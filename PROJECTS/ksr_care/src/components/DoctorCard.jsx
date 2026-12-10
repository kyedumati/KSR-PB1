import './DoctorCard.css'
import { getInitials, formatRupees } from "../utils/format.js";
import Avatar from './Avatar';


// function DoctorCard(props) { // props = {"name": "Dr. Asha Rao"}
function DoctorCard({name, specialty, qualification, fee, availableToday = false}) {
    return (

        <article className="doctor-card">
            <div className="doctor-top">
                <Avatar name={name}/>
                <div>
                    <h3>{name}</h3>
                    <p className="doctor-speicalty">{specialty}</p>
                    <p className="doctor-metadata">{qualification}</p>
                </div>
                <div className="doctor-row">
                    <span className="doctor-fee">{formatRupees(fee)} consulation</span>
                </div>
                <div className="doctor-actions">
                    <button type="button" className="btn"> 
                        Book Appointment
                    </button>
                </div>
            </div>
        </article>

    )
}

export default DoctorCard;