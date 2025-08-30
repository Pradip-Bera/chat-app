import React, { useState } from 'react'
import './Login.css'
import assets from '../../assets/assets';
import { signup ,login,restPass } from '../../config/firebase';
const Login = () => {

  const [currstate,setcurrstate] = useState("Sign up");
  const [username,setusername] = useState("");
  const [email,setemail] = useState("");
  const [password,setpassword] = useState("");

  const onSubmithandler = (event) =>{
      event.preventDefault();
      if(currstate=="Sign up")
      {
        signup(username,email,password);
      }
      else{
        login(email,password)
      }
  }
  return (
    <div className='login'>
      <img src={assets.logo_big} alt='' className='logo' />

      <form onSubmit={onSubmithandler} className='login-form'>
        <h2>{currstate}</h2>
        {currstate==="Sign up"?<input onChange={(e)=>setusername(e.target.value)} value={username} type="text" placeholder='username' className='form-input' required/>:null}
        <input  onChange={(e)=>setemail(e.target.value)} value={email}type="email" placeholder='Email address' className='form-input' required/>
        <input onChange={(e)=>setpassword(e.target.value)} value={password}  type="password" placeholder='password' className='form-input' required />
        <button type='submit'>{currstate==="Sign up" ? "Create acccount" : "Login now"}</button>
        <div className="login-term">
          <input type='checkbox' required/>
          <p>Agree to the terms of use & privacy policy.</p>
        </div>
        <div className="login-forgot">

          {
            currstate==="Sign up" ? <p className="login-toggle">Already have an account <span onClick={()=>setcurrstate("Login")}>Login here </span></p> :
            <p className="login-toggle">Create  an acccount <span onClick={()=>setcurrstate("Sign up")}>click here </span></p>
          }
          { currstate==="Login"?<p className="login-toggle">Forgot Password ? <span onClick={()=>restPass(email)}>reset here</span></p>:null
          }
          
        </div>
      </form>
    </div>
  )
}

export default Login
