import './DoctorCard.css'

function DoctorCard(props) { // props = {"name": "Dr. Asha Rao"}
    return (

        <article className="doctor-card">
            <div className="doctor-top">
                <div className="avatar">
                    YK
                </div>
                <div>
                    <h3>{props.name}</h3>
                    <p className="doctor-speicalty">{props.specialty}</p>
                    <p className="doctor-metadata">{props.qualification}</p>
                </div>
                <div className="doctor-row">
                    <span className="doctor-fee">{props.fee} consulation</span>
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