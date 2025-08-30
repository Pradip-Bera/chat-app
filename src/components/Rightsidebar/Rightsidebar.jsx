import React, { useContext, useEffect, useState } from "react";
import assests from "../../assets/assets";
import "./Rightsidebar.css";
import { logout } from "../../config/firebase";
import { Appcontext } from "../../context/Appcontext";
const Rightsidebar = () => {
  const { messages, chatuser } = useContext(Appcontext);
  const [msgImages, setImages] = useState([]);

  useEffect(() => {
    const imgs = messages.filter((msg) => msg.image).map((msg) => msg.image);
    setImages(imgs);
  }, [messages]);

  return chatuser ? (
    <div className="rs">
      <div className="rs-profile">
        <img src={chatuser.userdata.avatar} alt="" />
        <h3>
          {chatuser.userdata.name}{" "}
          {Date.now()-chatuser.userdata.lastSeen <=70000 ? <img className="dot" src={assests.green_dot} alt=''/> : null}
        </h3>
        <p>{chatuser.userdata.bio}</p>
      </div>
      <hr />
      <div className="rs-media">
        <p>Media</p>
        <div>
          {msgImages.map((url, index) => (
            <img onClick={()=>window.open(url)} key={index} src={url} alt="" />
          ))}
        </div>
      </div>
      <button onClick={() => logout()}>Logout</button>
    </div>
  ) : (
    <div className="rs">
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};

export default Rightsidebar;
