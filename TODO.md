# TODO - Book Appointment Feature

- [ ] Backend: Add `Backend/models/Appointment.js` with required schema + double-booking unique index
- [ ] Backend: Add `Backend/controllers/appointmentController.js` (book, list mine, get by id, cancel, reschedule) with validation + JWT auth
- [ ] Backend: Add `Backend/routes/appointmentRouter.js`
- [ ] Backend: Mount appointment routes in `Backend/server.js`
- [ ] Backend: Add/update prediction reference support if `predictionId` is present in booking payload

- [ ] Frontend: Add API methods in `Frontend/src/services/api.js`
- [ ] Frontend: Add `AppointmentBookingModal` component with auto-fill + validation + loading states
- [ ] Frontend: Add `Frontend/src/pages/MyAppointments.jsx` (list, cancel, reschedule)
- [ ] Frontend: Wire “Book Appointment” button into `Frontend/src/pages/Prediction.jsx`
- [ ] Frontend: Add route + navigation entry for My Appointments in `Frontend/src/App.jsx` (and/or Navbar)

- [ ] Frontend styling to match existing healthcare design
- [ ] Manual testing: booking, validation, cancel/reschedule, double booking prevention
- [ ] Run backend + frontend to ensure builds pass

