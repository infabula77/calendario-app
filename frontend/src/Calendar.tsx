import React, { useEffect, useState } from 'react';
import './Calendar.css';
import './Grid.css';
import PostCard from './PostCard'; // path corretto se il file si chiama PostCard.tsx

import '@fortawesome/fontawesome-free/css/all.css';
import { Link } from 'react-router-dom';
import EntryModal from './modals/EntryModal';

const setCookie = (name: string, value: string, days = 30) => {
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/`;
};

const getCookie = (name: string) => {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
};

type CalendarProps = {
  month: number;
  year: number;
  clientId: string;
  openModal: (content: React.ReactNode) => void;
};

const Calendar: React.FC<CalendarProps> = ({ month, year, clientId, openModal }) => {

  const [annoInizio, setAnnoInizio] = useState<number>(year); // fallback: year
  const [annoFine, setAnnoFine] = useState<number>(year);     // fallback: year
  const [posts, setPosts] = useState<{ [key: string]: any[] }>({});
  const [selMonth, setSelMonth] = useState(() => {
    const savedMonth = getCookie('cal_mese');
    return savedMonth ? parseInt(savedMonth, 10) : month;
  });

  const [selYear, setSelYear] = useState(() => {
    const savedYear = getCookie('cal_anno');
    return savedYear ? parseInt(savedYear, 10) : year;
  });


  const API_URL = process.env.REACT_APP_API_URL;

  // carico il caledanrio

  useEffect(() => {
    if (clientId) {
      console.log('Carico calendario per client ID:', clientId);

      fetch(`${API_URL}/backend/get-calendar.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          month: selMonth,
          year: selYear,
          client_id: clientId,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log('📅 Dati calendario ricevuti:', data);

          setPosts(data.post);
          setAnnoInizio(data.anni.primo);
          setAnnoFine(data.anni.ultimo);

          console.log('typeof data.post:', typeof data.post);
          console.log('Array.isArray:', Array.isArray(data.post));
          console.log('data.post:', data.post);

        })
        .catch((err) => {
          console.error('❌ Errore nel fetch calendario:', err);
        });
    }
  }, [selMonth, selYear, clientId]);

  useEffect(() => {
    setCookie('cal_mese', selMonth.toString());
    setCookie('cal_anno', selYear.toString());
  }, [selMonth, selYear]);

  const goToPrevMonth = () => {
    if (selMonth === 0) {
      setSelMonth(11);
      setSelYear(selYear - 1);
    } else {
      setSelMonth(selMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (selMonth === 11) {
      setSelMonth(0);
      setSelYear(selYear + 1);
    } else {
      setSelMonth(selMonth + 1);
    }
  };

  const goToToday = () => {
    const today = new Date();
    setSelMonth(today.getMonth());
    setSelYear(today.getFullYear());
  };


  // inizio a crare il selettore mese anno

  const mesi = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

  // Costruzione JSX e salvataggio in variabile
  const selettore = (
    <div className="selettori">
      <select
        className="selettore_mese"
        value={selMonth}
        onChange={(e) => setSelMonth(parseInt(e.target.value, 10))}
      >
        {mesi.map((nome, i) => (
          <option key={`mese-${i}`} value={i}>
            {nome}
          </option>
        ))}
      </select>

      <select
        className="selettore_anno"
        value={selYear}
        onChange={(e) => setSelYear(parseInt(e.target.value, 10))}
      >
        {Array.from({ length: annoFine - annoInizio + 1 }, (_, i) => {
          const anno = annoInizio + i;
          return (
            <option key={`anno-${anno}`} value={anno}>
              {anno}
            </option>
          );
        })}
      </select>
    </div>
  );

  // iniziamo con il calendario

  const getDaysInMonth = (m: number, y: number) => new Date(y, m + 1, 0).getDate();

  const rawFirstDay = new Date(selYear, selMonth, 1).getDay();
  const firstDayOfMonth = (rawFirstDay === 0 ? 6 : rawFirstDay - 1);
  const daysInMonth = getDaysInMonth(selMonth, selYear);

  const prevMonth = selMonth === 0 ? 11 : selMonth - 1;
  const prevYear = selMonth === 0 ? selYear - 1 : selYear;
  const daysInPrevMonth = getDaysInMonth(prevMonth, prevYear);


  const leadingDays = Array.from({ length: firstDayOfMonth }, (_, i) => {
    const day = daysInPrevMonth - firstDayOfMonth + i + 1;
    const dateObj = new Date(prevYear, prevMonth, day);
    return {
      day,
      current: false,
      date: dateObj.toLocaleDateString('sv-SE'),
      weekday: dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1,
    };
  });

  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateObj = new Date(selYear, selMonth, day);
    return {
      day,
      current: true,
      date: dateObj.toLocaleDateString('sv-SE'),
      weekday: dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1,
    };
  });

  const totalCells = leadingDays.length + currentMonthDays.length;
  const trailingCount = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);


  const trailingDays = Array.from({ length: trailingCount }, (_, i) => {
    const day = i + 1;
    const nextMonth = selMonth === 11 ? 0 : selMonth + 1;
    const nextYear = selMonth === 11 ? selYear + 1 : selYear;
    const dateObj = new Date(nextYear, nextMonth, day);
    return {
      day,
      current: false,
      date: dateObj.toLocaleDateString('sv-SE'),
      weekday: dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1,
    };
  });

  const fullDays = [...leadingDays, ...currentMonthDays, ...trailingDays];
  const giorni = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
  const rows = Math.ceil(fullDays.length / 7);
  const postsvuoti = posts["null"];
  const today = new Date().toLocaleDateString('sv-SE');


  return (

    <div >
      <div className='row'>
        <div className="calendar-nav col-6"> {selettore}</div>
        <div className="calendar-controls bt-group text-right col-6">
          <button className='btn' onClick={goToPrevMonth}><span className="fa fa-chevron-left"></span></button>
          <button className='btn' onClick={goToToday}><span className='fa fa-calendar-check'></span></button>
          <button className='btn' onClick={goToNextMonth}><span className="fa fa-chevron-right"></span></button>
        </div>
      </div>
      <div className="row">
        <div className="col-2 card">
          <h4>Post da assegnare</h4>
          {postsvuoti && postsvuoti.map((post) => (
            <PostCard post={post} clientId={clientId} key={post.id} openModal={openModal}/>
          ))}</div>
        <div className="calendar col-10">

          {giorni.map((d, idx) => (
            <div key={`label-${idx}`} className="label">{d}</div>
          ))}

          {fullDays.map((d, idx) => {
            const isLastRow = Math.floor(idx / 7) === rows - 1;
            const isLastCol = (idx + 1) % 7 === 0;
            const festivi = d.weekday === 5 || d.weekday === 6 ? 'festivo' : '';

            // isola solo i post della data
            const postsDelGiorno = posts[d.date]; // ← Cerca i post per questa data

            return (
              <React.Fragment key={idx}>
                <div
                  className={`cal_entry ${d.current ? '' : 'fuori_calendario'} ${isLastCol ? 'ultima_colonna' : ''} ${isLastRow ? 'ultima_riga' : ''} ${festivi} day-${d.weekday} ${today} ${d.date === today ? 'oggi' : ''}`}
                  data-date={d.date}
                >
                  <div className="row cal_header pt-1">
                    <div className="col-9 pl-1">
                      <a onClick={() => openModal(<EntryModal postId={0} date={d.date} />)}
  title="aggiungi">
                      <i className="fa-regular fa-calendar-plus"></i></a></div>
                    <div className={`col-3 pr-1 day `}>
                      {d.day}
                    </div>
                  </div>
                  {/* ✅ stampa i post se ci sono */}
                  {postsDelGiorno && postsDelGiorno.map((post) => (
                    <PostCard post={post} clientId={clientId} key={post.id} openModal={openModal} />
                  ))}



                </div>
              </React.Fragment>
            );
          })}

        </div></div>
    </div>
  );
};

export default Calendar;
