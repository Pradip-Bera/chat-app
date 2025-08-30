import React, { useContext, useState } from 'react'
import assests from '../../assets/assets'
import './Chatbox.css'
import { Appcontext } from '../../context/Appcontext'
import assets from '../../assets/assets'
import { useEffect } from 'react'
import { arrayUnion, doc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '../../config/firebase'
import upload from '../../lib/upload'
import { toast } from 'react-toastify'
const Chatbox = () => {
  const { userdata,messagesId,chatuser,messages,setmessages,chatvisible,setchatvisible} = useContext(Appcontext);
  const [input,setinput] =useState("");
  const sendMessage = async () => {
  try {
    if (input && messagesId) {
      await updateDoc(doc(db, "messages", messagesId), {
        messages: arrayUnion({
          sid: userdata.id,
          text: input,
          createdAt: new Date()
        })
      });

      const userIds = [chatuser.rid, userdata.id];

      for (const id of userIds) {
        const userchatsref = doc(db, "chats", id);
        const userChatsnapshot = await getDoc(userchatsref);

        if (userChatsnapshot.exists()) {
          const userChatdata = userChatsnapshot.data();
          const chatIndex = userChatdata.chatData.findIndex(
            (c) => c.messageId === messagesId   // ✅ fixed
          );

          if (chatIndex > -1) {
            userChatdata.chatData[chatIndex].lastMessage = input.slice(0, 30);
            userChatdata.chatData[chatIndex].updatedAt = Date.now();
            if (userChatdata.chatData[chatIndex].rid === userdata.id) {
              userChatdata.chatData[chatIndex].messageSeen = false;
            }

            await updateDoc(userchatsref, {
              chatData: userChatdata.chatData
            });
          }
        }
      }

      setinput(""); // ✅ clear input after sending
    }
  } catch (error) {
    toast.error(error.message);
  }
};

const senImage = async (e) =>{
  try {
    const fileurl = await upload(e.target.files[0]);
    if(fileurl && messagesId)
    {
      await updateDoc(doc(db, "messages", messagesId), {
        messages: arrayUnion({
          sid: userdata.id,
          image: fileurl,
          createdAt: new Date()
        })
      });

            const userIds = [chatuser.rid, userdata.id];

      for (const id of userIds) {
        const userchatsref = doc(db, "chats", id);
        const userChatsnapshot = await getDoc(userchatsref);

        if (userChatsnapshot.exists()) {
          const userChatdata = userChatsnapshot.data();
          const chatIndex = userChatdata.chatData.findIndex(
            (c) => c.messageId === messagesId   // ✅ fixed
          );

          if (chatIndex > -1) {
            userChatdata.chatData[chatIndex].lastMessage = "image";
            userChatdata.chatData[chatIndex].updatedAt = Date.now();
            if (userChatdata.chatData[chatIndex].rid === userdata.id) {
              userChatdata.chatData[chatIndex].messageSeen = false;
            }

            await updateDoc(userchatsref, {
              chatData: userChatdata.chatData
            });
          }
        }
      }
    }
  } catch (error) {
    toast.error(error.message);
  }
}

const convertimestamp = (timeStamp) =>{
  let date = timeStamp.toDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  if(hour>12)
  {
    return hour-12 + ":" + minute + "PM";
  }
  else{
    return hour + ":" + minute + "AM";
  }

}

useEffect(() => {
  if (messagesId) {
    const unsub = onSnapshot(doc(db, "messages", messagesId), (res) => {
      if (res.exists()) {
        setmessages(res.data().messages?.slice().reverse() || []);
      }
    });
    return () => unsub();
  }
}, [messagesId]);

  return chatuser? (
<div className={`chat-box ${chatvisible ? "" : "hidden"}`}>
      <div className="chat-user">
        <img src={chatuser.userdata.avatar} alt=''/>
        <p>{chatuser.userdata.name}{Date.now()-chatuser.userdata.lastSeen <=70000 ? <img className="dot" src={assests.green_dot} alt=''/> : null}</p>
        <img src={assests.help_icon} className='help'/>
        <img  onClick={()=>setchatvisible(false)} src={assets.arrow_icon} className='arrow' alt=''/>
      </div>

      <div className="chat-msg">
        {messages.map((msg,index)=>(
          <div key={index} className={msg.sid===userdata.id ? "s-msg" : "r-msg"}>
            {msg["image"]?
            <img className="msgimg" src={msg.image} alt=''/> :
           <p className='msg'>{msg.text}</p> }
            <div>
              <img src={msg.sid===userdata.id? userdata.avatar : chatuser.userdata.avatar} alt=''/>
              <p>{convertimestamp(msg.createdAt)}</p>
            </div>
          </div>
        ))}
  

      </div>

       < div className="chat-input">
        <input  onChange={(e)=>setinput(e.target.value)} value={input} type='text' placeholder='Send a message'/>
        <input onChange={senImage} type='file' id='image' accept='image/png, image/jpeg' hidden/>
        <label htmlFor='image'>
          <img src={assests.gallery_icon} alt=''/>
        </label>
        <img onClick={(e)=>sendMessage(e.target.value)} src={assests.send_button} alt=''/>
       </div>
    </div>
  ):<div className={`chat-welcome ${chatvisible ? "" : "hidden"}`}>

    <img src={assets.logo_icon} alt=''/>
    <p>Chat anytime, anywhere</p>

  </div>
}

export default Chatbox
