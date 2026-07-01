import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext.jsx";

const NotificationDropdown = () => {
  const { axios, getToken, user } = useAppContext();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const { data } = await axios.get("/api/user/notifications", { headers: { Authorization: `Bearer ${await getToken()}` } });
        if (data.success) setItems(data.notifications);
      } catch (error) { console.error("Notification load failed", error); }
    };
    load();
  }, [axios, getToken, user]);

  if (!user) return null;
  const unread = items.filter((item) => !item.readAt).length;
  return <div className="relative"><button onClick={() => setOpen((value) => !value)} className="relative" aria-label="Notifications"><Bell className="w-5" />{unread > 0 && <span className="absolute -top-2 -right-2 bg-primary text-[10px] rounded-full min-w-4 h-4 px-1">{unread}</span>}</button>{open && <div className="absolute right-0 mt-4 w-80 max-w-[90vw] rounded-2xl border border-white/10 bg-zinc-950/95 shadow-xl p-3"><p className="font-semibold p-2">Notifications</p>{items.length ? items.slice(0, 6).map((item) => <button key={item.id} onClick={async () => { if (!item.readAt) await axios.patch(`/api/user/notifications/${item.id}/read`, {}, { headers: { Authorization: `Bearer ${await getToken()}` } }); setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry)); }} className={`text-left w-full p-3 rounded-xl mb-1 ${item.readAt ? "text-gray-500" : "bg-white/5"}`}><p className="text-sm font-medium">{item.title}</p><p className="text-xs mt-1">{item.message}</p></button>) : <p className="text-sm text-gray-500 p-3">No notifications yet.</p>}</div>}</div>;
};

export default NotificationDropdown;
