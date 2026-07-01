import { Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext.jsx";

const WatchPartyButton = ({ movieId, title }) => {
  const { axios, getToken, navigate, user } = useAppContext();
  const create = async () => {
    if (!user) return toast.error("Sign in to plan with friends");
    try {
      const { data } = await axios.post("/api/watch-parties", { title: `${title} movie night`, movieId, options: { movie: [movieId] } }, { headers: { Authorization: `Bearer ${await getToken()}` } });
      if (data.success) navigate(data.invitePath);
    } catch (error) { toast.error(error.response?.data?.message || "Could not create watch party"); }
  };
  return <button onClick={create} className="flex items-center gap-2 px-5 py-3 text-sm border border-white/15 hover:border-primary rounded-md"><Users className="w-5" /> Plan with friends</button>;
};
export default WatchPartyButton;
