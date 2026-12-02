import Nav from "./components/Nav";
import BottomNav from "./components/BottomNav";
import OfflineBanner from "./components/OfflineBanner";
import { Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Error from "./pages/Error";
import Burger from "./components/Burger";
import { ToastContainer } from "react-toastify";
import { Suspense, useContext, useEffect } from "react";
import { lazyWithRetry } from "./utils/lazyWithRetry";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import { MyContext } from "./Context";
import ScrollToTop from "./components/ScrollToTop";
import TelegramFloatButton from "./components/TelegramFloatButton";
import CallFloatButton from "./components/CallFloatButton";
import LeadPopup from "./components/LeadPopup";
import LanguageLayout from "./components/LanguageLayout";
import LegacyRedirect from "./components/LegacyRedirect";
import { trackPageView } from "./analytics";

const AboutUs = lazyWithRetry(() => import("./pages/AboutUs"));
const Properties = lazyWithRetry(() => import("./pages/Properties"));
const DistrictListings = lazyWithRetry(() => import("./pages/DistrictListings"));
const Services = lazyWithRetry(() => import("./pages/Services"));
const ContactUs = lazyWithRetry(() => import("./pages/ContactUs"));
const LegalPage = lazyWithRetry(() => import("./pages/LegalPage"));
const PropertyPage = lazyWithRetry(() => import("./pages/PropertyPage"));
const CommercialPage = lazyWithRetry(() => import("./pages/CommercialPage"));
const Login = lazyWithRetry(() => import("./pages/Login"));
const Register = lazyWithRetry(() => import("./pages/Register"));
const Admin = lazyWithRetry(() => import("./pages/Admin"));
const CreateCard = lazyWithRetry(() => import("./components/CreateCard"));
const ChangeCard = lazyWithRetry(() => import("./components/ChangeCard"));
const AdminCards = lazyWithRetry(() => import("./pages/AdminCards"));
const CreateVilla = lazyWithRetry(() => import("./components/CreateVilla"));
const ChangeVilla = lazyWithRetry(() => import("./components/ChangeVilla"));
const ChangeCommercial = lazyWithRetry(() => import("./components/ChangeCommercial"));
const ListingsManager = lazyWithRetry(() => import("./components/admin/ListingsManager"));
const CreateCommercialPage = lazyWithRetry(() => import("./components/CreateCommercialPage"));
const EditCommercialPage = lazyWithRetry(() => import("./components/EditCommercialPage"));
const ChangeCommercialPage = lazyWithRetry(() => import("./components/ChangeCommercialPage"));
const Profile = lazyWithRetry(() => import("./pages/Profile"));
const ResetPassword = lazyWithRetry(() => import("./pages/ResetPassword"));
const ForgotPassword = lazyWithRetry(() => import("./pages/ForgotPassword"));
const UserProfile = lazyWithRetry(() => import("./components/UserProfile"));
const AdminUsers = lazyWithRetry(() => import("./pages/AdminUsers"));
const Favorites = lazyWithRetry(() => import("./pages/Favorites"));
const AddProperty = lazyWithRetry(() => import("./pages/AddProperty"));
const MyListings = lazyWithRetry(() => import("./pages/MyListings"));
const AdminLeads = lazyWithRetry(() => import("./pages/AdminLeads"));



const App = () => {

  const { isDark, profile } = useContext(MyContext);
  const isAdmin = profile?.role === "admin";
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);

  useEffect(() => {

    const bodyEl = document.body;

    if (isDark) {
      bodyEl.classList.add("whiteMode");
    } else {
      bodyEl.classList.remove("whiteMode");
    }

  }, [isDark]);

  return (
    <>
      <ScrollToTop />

      <Nav />
      <Burger />
      <BottomNav />
      <OfflineBanner />
      <TelegramFloatButton />
      <CallFloatButton />
      <LeadPopup />

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <RouteErrorBoundary>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/:lang" element={<LanguageLayout />}>
          <Route index element={<Home />} />
          <Route path="AboutUs" element={<AboutUs />} />
          <Route path="Properties" element={<Properties />} />
          <Route path="Properties/apartments/:district" element={<DistrictListings kind="apartments" />} />
          <Route path="Properties/commercial/:district" element={<DistrictListings kind="commercial" />} />
          <Route path="Services" element={<Services />} />
          <Route path="ContactUs" element={<ContactUs />} />
          <Route path="Privacy" element={<LegalPage kind="privacy" />} />
          <Route path="Terms" element={<LegalPage kind="terms" />} />
          <Route path="property/:id" element={<PropertyPage />} />
          <Route path="commercial/:id" element={<CommercialPage />} />
        </Route>

        <Route path="/" element={<LegacyRedirect />} />
        <Route path="/AboutUs" element={<LegacyRedirect />} />
        <Route path="/Properties" element={<LegacyRedirect />} />
        <Route path="/Services" element={<LegacyRedirect />} />
        <Route path="/ContactUs" element={<LegacyRedirect />} />
        <Route path="/property/:id" element={<LegacyRedirect />} />
        <Route path="/commercial/:id" element={<LegacyRedirect />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin/users"
          element={<AdminUsers />}
        />
        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/admin"
          element={<Admin />}
        />
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/add-property" element={<AddProperty />} />
        <Route path="/add-property/:kind/:id" element={<AddProperty />} />
        <Route path="/my-listings" element={<MyListings />} />
        {isAdmin && (
          <>
            <Route
              path="/commercial/edit/:id"
              element={<EditCommercialPage />}
            />
            <Route
              path="/admin/changeCommercialPage"
              element={
                <ChangeCommercialPage />
              }
            />


            <Route
              path="/admin/createCommercialPage"
              element={<CreateCommercialPage />}
            />
            <Route
              path="/admin/createCommercialPage/:id"
              element={<CreateCommercialPage />}
            />
            <Route
              path="/admin/changeCommercial/:id"
              element={<ChangeCommercial />}
            />
            <Route
              path="/admin/cards"
              element={<AdminCards />}
            />
            <Route
              path="/admin/commercials"
              element={<ListingsManager kind="commercial" />}
            />

            <Route
              path="/admin/createCard"
              element={<CreateCard />}
            />

            <Route
              path="/admin/changeCard"
              element={<ChangeCard />}
            />

            <Route
              path="/admin/changeCard/:id"
              element={<ChangeCard />}
            />
            <Route

              path="/admin/createVilla"

              element={<CreateVilla />}


            />
            <Route
              path="/admin/CreateVilla/:id"
              element={<CreateVilla />}

            />
            <Route
              path="/admin/changeVilla"
              element={<ChangeVilla />}
            />
            <Route
              path="/admin/leads"
              element={<AdminLeads />}
            />
          </>

        )}
        <Route path="*" element={<Error />} />

      </Routes>
      </Suspense>
      </RouteErrorBoundary>
    </>
  );
};

export default App;