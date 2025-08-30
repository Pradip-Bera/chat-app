import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { createContext, useEffect, useState, useRef } from "react";
import { auth, db } from "../config/firebase";
import { useNavigate } from "react-router-dom";

export const Appcontext = createContext();

const AppcontextProvider = (props) => {
  const navigate = useNavigate();

  const [userdata, setuserdata] = useState(null);
  const [chatdata, setChatdata] = useState([]);
  const [messagesId,setmessagesId] = useState(null);
  const [messages,setmessages] = useState([]);
  const [chatuser,setchatuser] = useState(null);
  const intervalRef = useRef(null);
  const [chatvisible,setchatvisible] = useState(false);

  const loadUserdata = async (uid) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
      console.error("User does not exist in Firestore!");
      return;
    }
      
      const userdata = { id: uid, ...userSnap.data() };
      setuserdata(userdata);

      // Navigate based on profile completion
      if (userdata.avatar && userdata.name) {
        navigate("/chat");
      } else {
        navigate("/profile");
      }

      // Update last seen
      await updateDoc(userRef, {
        lastSeen: Date.now(),
      });

      // Clear old interval if exists
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      // Keep updating lastSeen every 60s if user is logged in
      intervalRef.current = setInterval(async () => {
        if (auth.currentUser) {
          await updateDoc(userRef, {
            lastSeen: Date.now(),
          });
        }
      }, 60000);
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  // Sync chat data when user is available
  useEffect(() => {
    if (userdata) {
      const chatRef = doc(db, "chats", userdata.id);
      const unsub = onSnapshot(chatRef, async (res) => {
        const chatitems = res.data().chatData || [];
        const temData = [];

        for (const item of chatitems) {
          const userRef = doc(db, "users", item.rid);
          const userSnap = await getDoc(userRef);
          const userData = userSnap.data();
          temData.push({ ...item, userdata: userData });
        }

        setChatdata(
          temData.sort((a, b) => b.updatedAt - a.updatedAt) // ✅ make sure field matches your Firestore
        );
      });

      return () => unsub();
    }
  }, [userdata]);

  const value = {
    userdata,
    setuserdata,
    chatdata,
    setChatdata,
    loadUserdata,
    messagesId,setmessagesId,
    messages,setmessages,
    chatuser,setchatuser,
    chatvisible,setchatvisible

  };

  return (
    <Appcontext.Provider value={value}>
      {props.children}
    </Appcontext.Provider>
  );
};

export default AppcontextProvider;
