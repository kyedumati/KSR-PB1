

function Hero() {
   const city = "chennai";
   const doctorCount = 10;
   const fee = 650;
   const name = "Dr. ABC"
   const logoUrl = "/favicon.svg"
   return (
     <section className='hero'>
          <h3 className="abc">KSR Care</h3>
           <p>Book an appointment with doctor in few minutes, find in {city} location</p>
           <p>{doctorCount} available doctors</p>
        
     </section>
   )
}

export default Hero;