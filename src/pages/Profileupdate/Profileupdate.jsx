import React, { useContext, useEffect, useState } from "react";
import assests from "../../assets/assets";
import "./Profileupdate.css";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import upload from "../../lib/upload";
import { Appcontext } from "../../context/Appcontext";

const Profileupdate = () => {
  const navigate = useNavigate();
  const [image, setimage] = useState(false);
  const [name, setname] = useState("");
  const [bio, setbio] = useState("");
  const [uid, setuid] = useState("");
  const [previmage, setprevimg] = useState("");
  const { setuserdata } = useContext(Appcontext);

  const profileupdat = async (event) => {
    event.preventDefault();
    try {
      if (!previmage && !image) {
        toast.error("Upload profile picture");
        navigate('/profile');
        // return;
      }

      const docRef = doc(db, "users", uid);

      if (image) {
        const imgurl = await upload(image);
        setprevimg(imgurl);
        await updateDoc(docRef, {
          avatar: imgurl,
          bio,
          name,
        });
      } else {
        await updateDoc(docRef, {
          bio,
          name,
        });
      }

      const snap = await getDoc(docRef);
      setuserdata(snap.data());
      navigate("/chat");
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        setuid(user.uid);
        const docRef = doc(db, "users", user.uid);
        const docsnap = await getDoc(docRef);

        if (docsnap.data()?.name) {
          setname(docsnap.data().name);
        }
        if (docsnap.data()?.bio) {
          setbio(docsnap.data().bio);
        }
        if (docsnap.data()?.avatar) {
          setprevimg(docsnap.data().avatar);
        }
      } else {
        navigate("/");
      }
    });
  }, []);

  return (
    <div className="profile">
      <div className="profile-container">
        <form onSubmit={profileupdat}>
          <h3>Profile Details</h3>
          <label htmlFor="avatar">
            <input
              onChange={(e) => setimage(e.target.files[0])}
              type="file"
              id="avatar"
              accept=".png,.jpg,.jpeg"
              hidden
            />
            <img
              src={
                image
                  ? URL.createObjectURL(image)
                  : previmage
                  ? previmage
                  : assests.avatar_icon
              }
              alt="avatar"
            />
            upload profile image
          </label>
          <input
            onChange={(e) => setname(e.target.value)}
            value={name}
            className="name"
            type="text"
            placeholder="Your name"
            required
          />
          <textarea
            onChange={(e) => setbio(e.target.value)}
            value={bio}
            className="name"
            placeholder="Write your profile bio"
            required
          ></textarea>
          <button type="submit">Save</button>
        </form>
        <img
          className="profile-pic"
          src={
            image
              ? URL.createObjectURL(image)
              : previmage
              ? previmage
              : assests.logo_icon
          }
          alt="profile"
        />
      </div>
    </div>
  );
};

export default Profileupdate;
