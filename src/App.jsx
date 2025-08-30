import React, { useContext, useEffect } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import Login from './pages/Login/Login';
import Chat from './pages/Chat/Chat';
import Profileupdate from './pages/Profileupdate/Profileupdate';
 import { ToastContainer, toast } from 'react-toastify';
  import 'react-toastify/dist/ReactToastify.css';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { Appcontext } from './context/Appcontext';

const App = () => {
  const navigate = useNavigate();
  const {loadUserdata} = useContext(Appcontext);
  useEffect(()=>{
    onAuthStateChanged(auth,async (user)=>{
      if(user){
        navigate('/chat');
        await loadUserdata(user.uid);
      }
      else{
        navigate('/')
      }
    })
  },[])
  return (
    <>
    <ToastContainer/>
      <Routes>
        <Route path='/' element={<Login/>}/>
        <Route path='/chat' element={<Chat/>}/>
        <Route path='/profile' element={<Profileupdate/>}/>
      </Routes>
    </>
  )
}

export default App
