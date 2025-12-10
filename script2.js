// Utility function to get days in a month
function daysInMonth(month, year) {
    return new Date(year, month, 0).getDate();
}

// Utility function to generate calendar HTML dynamically
function generateCalendar(year, month, highlightDay) {
    // Month is 1-indexed (1=Jan, 12=Dec)
    const date = new Date(year, month - 1, 1);
    const monthName = date.toLocaleString('en-US', { month: 'long' });
    const monthHeader = `${monthName} ${year}`;
    
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    let html = `<div class="calendar-box">`;
    html += `<div class="calendar-month-header">${monthHeader}</div>`;
    html += `<table><thead><tr>`;
    dayNames.forEach(d => html += `<th>${d}</th>`);
    html += `</tr></thead><tbody>`;

    let day = 1;
    let started = false;

    // Loop through weeks
    for (let i = 0; i < 6; i++) {
        let row = '<tr>';
        let rowHasContent = false;
        for (let j = 0; j < 7; j++) {
            if (!started) {
                if (date.getDay() === j) {
                    started = true;
                } else {
                    row += '<td></td>';
                    continue;
                }
            }

            if (day <= daysInMonth(month, year)) {
                let classAttr = (day === highlightDay) ? 'class="highlight-date"' : '';
                row += `<td ${classAttr}>${day}</td>`;
                day++;
                rowHasContent = true;
            } else {
                row += '<td></td>';
            }
        }
        row += '</tr>';
        
        if (rowHasContent) {
            html += row;
        }
        
        if (day > daysInMonth(month, year)) break;
    }

    html += `</tbody></table></div>`;
    return html;
}

// Function to set default dates on page load (Aaj ki date)
function populateSelects() {
    // Note: Isko live environment mein new Date() use karna chahiye.
    // Hum yahan hardcode kar rahe hain jaisa aapne pichle response mein chaha tha.
    const today = new Date(2025, 11, 10); 
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Populate Months
    document.querySelectorAll('.date-select[id$="-month"]').forEach(select => {
        select.innerHTML = '';
        months.forEach((monthName, index) => {
            const option = document.createElement('option');
            option.value = index + 1;
            option.textContent = monthName;
            select.appendChild(option);
        });
    });

    // Populate Days (up to 31)
    document.querySelectorAll('.date-select[id$="-day"]').forEach(select => {
        select.innerHTML = '';
        for (let i = 1; i <= 31; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = i.toString().padStart(2, '0');
            select.appendChild(option);
        }
    });

    // Set defaults for DOB (User editable example)
    document.getElementById('dob-month').value = '8';
    document.getElementById('dob-day').value = '10';
    document.getElementById('dob-year').value = '2010';
    
    // Set current date for "Age at the Date of"
    document.getElementById('calc-month').value = currentMonth;
    document.getElementById('calc-day').value = currentDay;
    document.getElementById('calc-year').value = currentYear;
}


// Core Calculation Function: Shows result only after click
function calculateAge() {
    // 1. Get dates from input fields
    const dobYear = parseInt(document.getElementById('dob-year').value);
    const dobMonth = parseInt(document.getElementById('dob-month').value); 
    const dobDay = parseInt(document.getElementById('dob-day').value); 

    const calcYear = parseInt(document.getElementById('calc-year').value);
    const calcMonth = parseInt(document.getElementById('calc-month').value);
    const calcDay = parseInt(document.getElementById('calc-day').value);

    const resultArea = document.getElementById('result-area');
    const resultDiv = document.getElementById('result-age');
    const calendarContainer = document.getElementById('calendar-container');

    // Convert to Date objects
    const dob = new Date(dobYear, dobMonth - 1, dobDay);
    const calcDate = new Date(calcYear, calcMonth - 1, calcDay);

    // Validation
    if (isNaN(dob.getTime()) || isNaN(calcDate.getTime()) || dob > calcDate) {
        resultDiv.innerHTML = '<p style="color: red;">Invalid dates selected or Date of Birth must be before Calculation Date.</p>';
        resultArea.style.display = 'block'; // Show error in result box
        calendarContainer.innerHTML = '';
        return;
    }

    // --- Age Calculation Logic ---
    let years = calcDate.getFullYear() - dob.getFullYear();
    let months = calcDate.getMonth() - dob.getMonth();
    let days = calcDate.getDate() - dob.getDate();

    if (days < 0) {
        months--;
        const prevMonth = new Date(calcDate.getFullYear(), calcDate.getMonth(), 0); 
        days += prevMonth.getDate();
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    // Total units calculation
    const msInDay = 1000 * 60 * 60 * 24;
    const diffTime = calcDate.getTime() - dob.getTime();
    const totalDays = Math.floor(diffTime / msInDay);

    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysAfterWeeks = totalDays % 7;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;
    
    // --- Display Result ---
    const htmlContent = `
        <p><strong>Age:</strong></p>
        <p>${years} years ${months} months ${days} days</p>
        <p>or ${years * 12 + months} months ${days} days</p>
        <p>or ${totalWeeks.toLocaleString()} weeks ${remainingDaysAfterWeeks} days</p>
        <p>or ${totalDays.toLocaleString()} days</p>
        <p>or ${totalHours.toLocaleString()} hours</p>
        <p>or ${totalMinutes.toLocaleString()} minutes</p>
        <p>or ${totalSeconds.toLocaleString()} seconds</p>
    `;

    resultDiv.innerHTML = htmlContent;

    // --- Generate and Display Dynamic Calendars ---
    const dobCalendar = generateCalendar(dobYear, dobMonth, dobDay);
    const calcCalendar = generateCalendar(calcYear, calcMonth, calcDay);
    
    calendarContainer.innerHTML = dobCalendar + calcCalendar;
    
    // Result Area ko visible karein!
    resultArea.style.display = 'block'; 
}

// Page load par sirf default dates set karein
window.onload = function() {
    populateSelects();
};