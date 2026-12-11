import { useEffect, useLayoutEffect, useState } from "react";
import App from "./App.jsx";
import AdminBookings from "./AdminBookings.jsx";
import Hotels from "./Hotels.jsx";
import Rentals from "./Rentals.jsx";

const PAGES = {
  "#home": <App />,
  "#hotels": <Hotels />,
  "#cars": <Rentals key="car" type="car" />,
  "#bikes": <Rentals key="bike" type="bike" />,
  "#admin": <AdminBookings />
};

// Show the page named in the address. Other hashes, such as #why-travelx, only
// scroll within the page that is already open.
function Root() {
  const [page, setPage] = useState(() =>
    Object.hasOwn(PAGES, window.location.hash) ? window.location.hash : "#home"
  );

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash || "#home";
      if (Object.hasOwn(PAGES, hash)) setPage(hash);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  return PAGES[page];
}

export default Root;
