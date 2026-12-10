import { useEffect, useState } from "react";
import App from "./App.jsx";
import AdminBookings from "./AdminBookings.jsx";

// Show the admin page at #admin and the flight search everywhere else.
function Root() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return hash === "#admin" ? <AdminBookings /> : <App />;
}

export default Root;
