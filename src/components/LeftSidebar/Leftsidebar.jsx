import React, { useContext, useEffect, useState } from "react";
import "./Leftsidebar.css";
import assests from "../../assets/assets";
import { useNavigate } from "react-router-dom";
import { Appcontext } from "../../context/Appcontext";
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, logout } from "../../config/firebase";
import { toast } from "react-toastify";
const Leftsidebar = () => {
  const navigate = useNavigate();
  const { userdata, chatdata,chatuser,setchatuser,messagesId,setmessagesId,chatvisible,setchatvisible } = useContext(Appcontext);
  const [user, setUser] = useState(null);
  const [showserach, setshowserach] = useState(false);

  const inputHandler = async (e) => {
    try {
      const input = e.target.value.trim();
      if (input) {
        setshowserach(true);
        const userRef = collection(db, "users");
        const q = query(userRef, where("username", "==", input.toLowerCase()));
        const querysnap = await getDocs(q);

        if (!querysnap.empty && userdata) {
          const searchedUser = {
            id: querysnap.docs[0].id,
            ...querysnap.docs[0].data(),
          };

          // skip self
          if (searchedUser.id !== userdata.id) {
            const userExists = chatdata.some((c) => c.rid === searchedUser.id);

            if (!userExists) {
              setUser(searchedUser);
            } else {
              setUser(null);
            }
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } else {
        setshowserach(false);
      }
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const addChat = async () => {
    try {
      if (!user || !userdata) return;

      // check if chat already exists
      const chatExists = chatdata.some((c) => c.rid === user.id);
      if (chatExists) {
        toast.info("Chat already exists!");
        return;
      }

      const messageRef = collection(db, "messages");
      const chatsref = collection(db, "chats");

      // create a new empty messages doc
      const newMessageref = doc(messageRef);
      await setDoc(newMessageref, {
        createdAt: serverTimestamp(),
        messages: [],
      });

      // chat object for current user
      const chatEntryForCurrent = {
        messageId: newMessageref.id,
        lastMessage: " ",
        rid: user.id,
        updatedAt: Date.now(),
        messageSeen: true,
      };

      // chat object for other user
      const chatEntryForOther = {
        messageId: newMessageref.id,
        lastMessage: " ",
        rid: userdata.id,
        updatedAt: Date.now(),
        messageSeen: true,
      };

      // ensure current user's chats doc exists or create it
      await setDoc(
        doc(chatsref, userdata.id),
        { chatData: arrayUnion(chatEntryForCurrent) },
        { merge: true } // ✅ create doc if not exists
      );

      // ensure other user's chats doc exists or create it
      await setDoc(
        doc(chatsref, user.id),
        { chatData: arrayUnion(chatEntryForOther) },
        { merge: true }
      );

const uSnap = await getDoc(doc(db,"users",user.id));
const uData = uSnap.data();
setChat({
  messagesId:newMessageref.id,
  lastMessage:"",
  rid:user.id,
  updatedAt:Date.now(),
  messageSeen:true,
  userdata:uData
})
setshowserach(false);
setchatvisible(true)

      toast.success("New chat created!");
    } catch (error) {
      console.error("Add chat error:", error);
      toast.error(error.message);
    }
  };

  const setChat = async (item) =>{
    try {

      setmessagesId(item.messageId);
    setchatuser(item);
    const userChatsRef = doc(db,'chats',userdata.id);
    const userChatsSnapshot = await getDoc(userChatsRef);
    const userChatdata = userChatsSnapshot.data();
    const chatIndex = userChatdata.chatData.findIndex((c)=>c.messageId===item.messageId);
    userChatdata.chatData[chatIndex].messageSeen = true;
    await updateDoc(userChatsRef,{
      chatData : userChatdata.chatData
    })
    setchatvisible(true);
      
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(()=>{
    const updateChatuserdata
 = async () =>{
  if(chatuser)
  {
    const userRef = doc(db,"users",chatuser.userdata.id);
    const usersnap = await getDoc(userRef);
    const userData = usersnap.data();
    setchatuser(prev=>({...prev,userData:userData}))
  }
 }
 updateChatuserdata(); 
 },[chatdata]);

  return (
    <div className={`ls ${chatvisible ? "hidden" : ""}`}>
      <div className="ls-stop">
        <div className="ls-nav">
          <img src={assests.logo} className="logo " alt="" />
          <div className="menu">
            <img src={assests.menu_icon} alt="" />
            <div className="sub-menu">
              <p onClick={() => navigate("/profile")}>Edit Profile</p>
              <hr />
              <p onClick={()=>logout()}>Logout</p>
            </div>
          </div>
        </div>
        <div className="ls-search">
          <img src={assests.search_icon} alt="" />
          <input
            onChange={inputHandler}
            type="text"
            placeholder="search here"
          />
        </div>
      </div>
      <div className="ls-list">
        {showserach && user ? (
          <div onClick={addChat} className="friends add-user">
            <img src={user.avatar} alt="" />
            <p>{user.name}</p>
          </div>
        ) : chatdata && chatdata.length > 0 ? (
          chatdata.map((item, index) => (
            <div onClick={()=>setChat(item)} key={index} className={`friends ${item.messageSeen ? "" : "border"}`}>
              <img src={item.userdata?.avatar} alt="" />
              <div>
                <p>{item.userdata?.name}</p>
                 <span>
      {item.lastMessage && item.lastMessage.trim() !== "" 
        ? item.lastMessage 
        : "No messages yet"}
    </span>
              </div>
            </div>
          ))
        ) : (
          <p className="no-chat">No chats yet</p>
        )}
      </div>
    </div>
  );
};

export default Leftsidebar;
