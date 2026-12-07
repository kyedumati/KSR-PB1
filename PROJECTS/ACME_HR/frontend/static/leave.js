const form = document.getElementById("leave-request-form");

const leaveRequestData = { // get leave request apis
    employee_id: "E-1002",
    email_id: "test@gmail.com",
    start_date: "2024-06-01",
    end_date: "2024-06-10",
    reason: "I am requesting leave for personal reasons. I have some important family matters to attend to during this period.",
    leave_type: "Earned leave",
    gender: "M",
    day_type: "Full Day"
};

function renderFormData() {
    document.getElementById("employee_id").value = leaveRequestData.employee_id;
    document.getElementById("email_id").value = leaveRequestData.email_id;
    document.getElementById("start_date").value = leaveRequestData.start_date;
    document.getElementById("end_date").value = leaveRequestData.end_date;
    document.getElementById("reason").value = leaveRequestData.reason;
    document.getElementById("leave_type").value = leaveRequestData.leave_type;
    document.getElementById("gender").value = leaveRequestData.gender;
    // document.getElementById("day_type").value = leaveRequestData.day_type;

}

renderFormData(); // Render the form with the leave request data

function validateForm() {
    const reason = document.getElementById("reason").value;

    if(reason == "") {
        alert("Please enter a reason for the leave request.");
        return false;
    } else if(reason.length < 20) {
        alert("Reason must be at least 20 characters long.");
        return false;
    }

    return true;
}


form.addEventListener("submit", async function(event) {
    event.preventDefault(); // Prevent the default form submission

    validateForm();

    // const empid = document.getElementById("employee_id").value;
    // const email = document.getElementById("email_id").value;
    // const startDate = document.getElementById("start_date").value;
    // const endDate = document.getElementById("end_date").value;
    // const reason = document.getElementById("reason").value;


    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    console.log(data);
    console.log(typeof data);

    let body = JSON.stringify(data);

    const response = await fetch("http://localhost:8000/leaveform", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: body
    });

    if (response.ok) {
        alert("Leave request submitted successfully!");
        // form.reset(); // Reset the form after successful submission
    } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.message}`);
    }


});


/*
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch("http://127.0.0.1:8000/leaveform", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            alert("Leave request submitted successfully!");
            form.reset();
        } else {
            const errorData = await response.json();
            alert(`Error: ${errorData.message}`);
        }
    } catch (error) {
        console.error("Error submitting leave request:", error);
        alert("An error occurred while submitting the leave request.");
    }
});
*/