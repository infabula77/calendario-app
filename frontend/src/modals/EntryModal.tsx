import React, { useState } from 'react';

type EntryModalProps = {
  postId: number;
  date?: string;
};

const EntryModal: React.FC<EntryModalProps> = ({ postId, date }) => {
  const [activeTab, setActiveTab] = useState<'post' | 'log'>('post');

  return (
    <div className='modal-body'>
      <div className="modal_tab tab-container row">
        <div className="col-6">
          <a
            className={activeTab === 'post' ? 'tab attiva' : 'tab'}
            onClick={() => setActiveTab('post')}
          >
            Contenuto
          </a>
          <a
            className={activeTab === 'log' ? 'tab attiva' : 'tab'}
            onClick={() => setActiveTab('log')}
          >
            Dettagli
          </a>

        </div>
        <div className="calendar-controls bt-group text-right col-6">
          <button className="btn"><span className="fa fa-chevron-left"></span></button>

          <button className="btn"><span className="fa fa-chevron-right"></span></button>
        </div>
      </div>

      <div className="modal_tab_content modal-content">
        {activeTab === 'post' && (
          <div>
            <h3>Modifica contenuto</h3>
            <p>ID post: {postId}</p>
            <p>Data: {date}</p>
          </div>
        )}

        {activeTab === 'log' && (
          <div>
            <h3>Dettagli post</h3>
            <p>Qui puoi modificare i metadati</p>
          </div>
        )}


      </div>
    </div>
  );
};

export default EntryModal;
