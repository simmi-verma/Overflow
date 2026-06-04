import {useState} from "react";
import axios from "axios"

function App(){
 
  const [formData, setFormData]=useState({

    email:"",
    password:"",

  })

  const handleChange=(e)=>{
  setFormData({
    ...formData, [e.target.name]:e.target.value,
  });
  }
  const handleSubmit=async (e)=>{
    console.log(formData);
    e.preventDefault();
 try{
    const response=await axios.post(
            "http://localhost:3001/auth/login", formData
    );
    console.log(response.data);
    alert("login successfull");
  } catch(err){
    console.error(err.response.data);
    alert("login failed");
  }
  }
  return (
     <div className="login-container">
      <h2>Create Account</h2>

      <form onSubmit={handleSubmit}>
        

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="simmi@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

      
        <button type="submit">Register</button>
      </form>
    </div>
  )
}
export default App;