import {useState} from "react";
import axios from "axios"

function App(){
 
  const [formData, setFormData]=useState({
    name:"",
    email:"",
    password:"",
    phone:"",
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
            "http://localhost:3001/auth/register", formData
    );
    console.log(response.data);
    alert("registeration successfull");
  } catch(err){
    console.error(err.response.data);
    alert("registeration failed");
  }
  }
  return (
     <div className="register-container">
      <h2>Create Account</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="John"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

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

        <div>
          <label>Phone (Optional)</label>
          <input
            type="tel"
            name="phone"
            placeholder="+91 9876543210"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>

        <button type="submit">Register</button>
      </form>
    </div>
  )
}
export default App;