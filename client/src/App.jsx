import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { PREFIXED, RENAMED_PAGES } from "./i18n/paths";
import Home from "./pages/Home";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Transport from "./pages/Transport";
import Hebergement from "./pages/Hebergement";
import Guides from "./pages/Guides"; 
import Activities from "./pages/Activities";
import EquipmentRentals from "./pages/EquipmentRentals";
import Photography from "./pages/Photography";
import FoodDining from "./pages/FoodDining";
import Ticketreservations from "./pages/Ticketsreservations";
import Circuits from "./pages/Circuits";
import CircuitDetail from "./pages/CircuitDetail";
import ActivityDetail from "./pages/ActivityDetail";
import LongStay from "./pages/LongStay";
import Destinations from "./pages/Destinations";
import DestinationDetail from "./pages/DestinationDetail";
import PlaceDetail from "./pages/PlaceDetail";
import Excurssions from "./pages/Excurssions";
import CruiseExcursions from "./pages/CruiseExcurssions";
import TailorMade from "./pages/TailorMade";
import MyTrip from "./pages/MyTrip";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminCircuits from "./pages/admin/AdminCircuits";
import CircuitEditor from "./pages/admin/CircuitEditor";
import AdminInbox from "./pages/admin/AdminInbox";
import AdminOffers from "./pages/admin/AdminOffers";
import OfferEditor from "./pages/admin/OfferEditor";
import AdminTexts from "./pages/admin/AdminTexts";
import AdminDestinations from "./pages/admin/AdminDestinations";
import DestinationEditor from "./pages/admin/DestinationEditor";
import AdminBlog from "./pages/admin/AdminBlog";
import PostEditor from "./pages/admin/PostEditor";
import AdminPhotos from "./pages/admin/AdminPhotos";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminUser from "./pages/admin/AdminUser";
import TextsEditor from "./pages/admin/TextsEditor";
import PageGate from "./pages/PageGate";
import SmoothScroll from "./components/SmoothScroll";

// Pages du site public, en anglais à la racine (/circuits) et dans les autres langues sous /fr, /de... (/fr/circuits)
const publicRoutes = (
  <>
    <Route index element={<Home />} />
    <Route path="blog" element={<Blog />} />
    <Route path="blog/:slug" element={<BlogPost />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="transport" element={<Transport />} />
    <Route path="accommodation" element={<Hebergement />} />
    <Route path="guides" element={<Guides />} />
    <Route path="activities" element={<Activities/>}/>
    <Route path="activities/:slug" element={<ActivityDetail />} />
    <Route path="equipment-rentals" element={<EquipmentRentals />} />
    <Route path="photography" element={<Photography />} />
    <Route path="food-dining" element={<FoodDining/>} />
    <Route path="ticket-reservation" element={<Ticketreservations/>} />
    <Route path="circuits" element={< Circuits/>}/>
    <Route path="circuits/:slug" element={<CircuitDetail />} />
    <Route path="long-stay" element={< LongStay/>}/>
    <Route path="destinations" element={< Destinations/>}/>
    <Route path="destinations/:slug/:placeSlug" element={<PlaceDetail />} />
    <Route path="destinations/:slug" element={<DestinationDetail />} />
    <Route path="excursions" element={<Excurssions/>}/>
    <Route path="cruise-excursions" element={<CruiseExcursions />} />
    <Route path="tailor-made" element={<TailorMade />} />
    <Route path="my-trip" element={<MyTrip />} />
    <Route path="login" element={<Auth key="login" mode="login" />} />
    <Route path="register" element={<Auth key="register" mode="register" />} />
    <Route path="forgot-password" element={<ForgotPassword />} />
    <Route path="reset-password" element={<ResetPassword />} />
    <Route path="account" element={<Account />} />
    {/* Anciennes adresses (liens gardés dans « Mon voyage », articles...) : vers la nouvelle, même langue */}
    {Object.entries(RENAMED_PAGES).map(([from, to]) => (
      <Route key={from} path={from.slice(1)} element={<Navigate to={`..${to}`} replace />} />
    ))}
  </>
);

// /fr/... : pages en français ; un premier segment qui n'est pas une langue (/xyz) n'affiche rien
function LanguageRoute() {
  const { lang } = useParams();
  return PREFIXED.includes(lang) ? <PageGate /> : null;
}

function App() {
  return (
    <>
    {/* Défilement doux du site public (Lenis + GSAP) */}
    <SmoothScroll />
    <Routes>
      <Route path="/" element={<PageGate />}>{publicRoutes}</Route>
      <Route path=":lang" element={<LanguageRoute />}>{publicRoutes}</Route>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="circuits" replace />} />
        <Route path="circuits" element={<AdminCircuits />} />
        <Route path="circuits/new" element={<CircuitEditor key="new" />} />
        <Route path="circuits/:slug" element={<CircuitEditor />} />
        <Route path="offers" element={<Navigate to="activity" replace />} />
        <Route path="offers/:kind" element={<AdminOffers />} />
        <Route path="offers/:kind/new" element={<OfferEditor key="new" />} />
        <Route path="offers/:kind/:id" element={<OfferEditor />} />
        <Route path="destinations" element={<AdminDestinations />} />
        <Route path="destinations/new" element={<DestinationEditor key="new" />} />
        <Route path="destinations/:slug" element={<DestinationEditor />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="blog/new" element={<PostEditor key="new" />} />
        <Route path="blog/:slug" element={<PostEditor />} />
        <Route path="photos" element={<AdminPhotos />} />
        <Route path="texts" element={<AdminTexts />} />
        <Route path="texts/:namespace" element={<TextsEditor />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:id" element={<AdminUser />} />
        <Route path="inbox" element={<AdminInbox />} />
      </Route>
    </Routes>
    </>
  );
}

export default App;