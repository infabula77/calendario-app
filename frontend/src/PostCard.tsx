import React, { useState } from 'react';
import EntryModal from './modals/EntryModal';

type PostCardProps = {
  post: any;
  clientId: string;
  openModal: (content: React.ReactNode) => void;
};

const PostCard: React.FC<PostCardProps> = ({ post, clientId, openModal }) => {

  const [activeIndex, setActiveIndex] = useState(0);

  const approved = post.approved === 1 ? "approved" : "";
  const facebook = post.facebook === 1 ? "facebook" : "";
  const instagram = post.instagram === 1 ? "instagram" : "";
  const instagram_story = post.instagram_story === 1 ? "instagram_story" : "";
  const youtube = post.youtube === 1 ? "youtube" : "";
  const linkedin = post.linkedin === 1 ? "linkedin" : "";
  const website = post.website === 1 ? "website" : "";
  const published = post.published === 1 ? "published" : "";

  const API_URL = process.env.REACT_APP_API_URL;
  const link = `${API_URL}/uploads/client_${clientId}/${post.id}/`;
  const fileList = post.file ? post.file.split(',').map((f: string) => f.trim()).filter((f: string) => f) : [];

    const handleEditClick = () => {
    openModal(<EntryModal postId={post.id} />);
  };


  // Costruisci l'array dei file visibili (immagini o placeholder video)
  const fileUrls = fileList.map((filename: string) => {
    const isVideo = filename.match(/\.(mp4|mov|webm)$/i);
    return isVideo
      ? `${API_URL}/uploads/anteprima-video.png`
      : `${link}${filename}`;
  });

  return (
    <div key={post.id} data-id={post.id} className={`entry card ${approved} ${facebook} ${instagram} ${instagram_story} ${youtube} ${linkedin} ${website} ${published}`}>
      <div className='row header-entry'>
        <div className='col-10'>
          <span className="icona_header_entry sp_approved"></span>
          <span className="icona_header_entry sp_facebook"></span>
          <span className="icona_header_entry sp_instagram"></span>
          <span className="icona_header_entry sp_instagram_story"></span>
          <span className="icona_header_entry sp_youtube"></span>
          <span className="icona_header_entry sp_linkedin"></span>
          <span className="icona_header_entry sp_website"></span>
          <span className="icona_header_entry sp_published"></span>
        </div>
      <div className='col-2 text-right'>
  <a
  className="icon-button button"
  onClick={() => openModal(<EntryModal postId={post.id} />)}
  title="Modifica"
>
  <i className="fa-solid fa-pencil mr-2"></i>
</a>
</div>
      </div>

      <div className='row'>
        <div className='col-12'>{post.title}</div>
      </div>

      {fileUrls.length > 0 && (
        <div className='row'>
          <div className='col-12 carosello'>

            {/* NAV DOTS */}
            {fileUrls.length > 1 && (
              <div className='col-12 navigator'>
                {fileUrls.map((url: string, i: number) => (
                  <span
                    key={i}
                    className={`nav-dot ${i === activeIndex ? "selezionato" : ""}`}
                    data-bg={url}
                    onClick={() => setActiveIndex(i)}
                  ></span>
                ))}
              </div>
            )}

            {/* SINGLE VISIBLE IMAGE */}
            <div
              className="post-thumb attiva"
              style={{ backgroundImage: `url(${fileUrls[activeIndex]})` }}
            ></div>

          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
