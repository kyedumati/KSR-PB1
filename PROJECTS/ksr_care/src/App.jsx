import { useState } from 'react'
import './App.css'

function App() { // it is a component its alwywas starts with capital letter
  // <main className="container"> // looks like HTML, but actually its JSX, note className not class
   const city = "chennai";
   const doctorCount = 10;
   const fee = 650;
   const name = "Dr. ABC"
  return (
   
        <>
           
           <h1 className="abc">KSR Care</h1>
           <p>Book an appointment with doctor in few minutes, find in {city} location</p>

           <p> {doctorCount} doctors</p>
           <p> fee is {fee}</p>
           <p>{ name.toUpperCase() }</p>
           <p>{ fee> 500 ? "premium" : "standard" }</p>
           
        </>
     );  // it is going to be shown or render to user page
}

export default App // makes the component avaialble to main.jsx
