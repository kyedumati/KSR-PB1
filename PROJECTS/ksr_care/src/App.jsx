import { useState } from 'react'
import './App.css'
import Hero from './components/Hero';
import Header from './components/Header';
import DoctorCard from './components/DoctorCard';
import Footer from './components/Footer';
import doctors from './data/doctors';
import DoctorList from './components/DoctorList';



function App() { // it is a component its alwywas starts with capital letter
  // <main className="container"> // looks like HTML, but actually its JSX, note className not class
  
  return (
    <>
          <Header/>
          <main className='container'>
            <Hero/>
            <section className='section'>
              <div className='section-head'>
                  <h2>These are our available doctors</h2>
              </div>
              <DoctorList doctors={doctors}/>
            </section>

          </main>
          <Footer/>
      </>
     );  // it is going to be shown or render to user page
}

export default App // makes the component avaialble to main.jsx
