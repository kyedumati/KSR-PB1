import DoctorCard from "./DoctorCard";


function DoctorList({doctors}) {
    if (doctors.length == 0) {
        return <p>No doctors found</p>
    }
    return (
        <div className="doctor-grid">
            {  
                doctors.map((doctor) => (
                    <DoctorCard name={doctor.name} specialty={doctor.specialty} qualification={doctor.qualification + doctor.experience}
                     fee={doctor.fee}/>
                ))
            }
        </div>
    )
}

export default DoctorList;

