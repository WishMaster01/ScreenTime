import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { assets } from "../assets/assets.js";
import Loading from "../components/Loading.jsx";
import { ArrowRightIcon, ClockIcon } from "lucide-react";
import ISOTimeFormat from "../library/ISOTimeFormat.js";
import BlurCircle from "../components/BlurCircle.jsx";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext.jsx";

const SeatLayout = () => {
  const groupRows = [
    ["A", "B"],
    ["C", "D"],
    ["E", "F"],
    ["G", "H"],
    ["I", "J"],
  ];

  const { id, date } = useParams();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [show, setShow] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [pricing, setPricing] = useState(null);

  const { axios, getToken, user } = useAppContext();

  const navigate = useNavigate();

  const getShow = useCallback(async () => {
    // const show = dummyShowsData.find((show) => show._id === id);
    // if (show) {
    //   setShow({
    //     movie: show,
    //     dateTime: dummyDateTimeData,
    //   });
    // }

    try {
      const { data } = await axios.get(`/api/show/${id}`);

      if (data.success) {
        setShow(data);
      }
    } catch (error) {
      console.log(error.message);
    }
  }, [axios, id]);

  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      return toast("PLEASE SELECT TIME FIRST TO PROCEED");
    }
    if (!selectedSeats.includes(seatId) && selectedSeats.length > 4) {
      return toast("YOU CAN ONLY SELECT 5 SEATS AT A TIME");
    }
    if (occupiedSeats.includes(seatId)) {
      return toast("THIS SEAT IS ALREADY BOOKED");
    }
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((seat) => seat !== seatId)
        : [...prev, seatId],
    );
  };

  const renderSeats = (row, count = 9) => (
    <div key={row} className="flex gap-2 mt-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: count }, (_, i) => {
          const seatId = `${row}${i + 1}`;
          return (
            <button
              key={seatId}
              onClick={() => handleSeatClick(seatId)}
              disabled={occupiedSeats.includes(seatId)} // prevent clicking occupied
              className={`h-8 w-8 rounded border border-primary/60 cursor-pointer
              ${selectedSeats.includes(seatId) ? "bg-primary text-white" : ""}
              ${
                occupiedSeats.includes(seatId)
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }
            `}
            >
              {seatId}
            </button>
          );
        })}
      </div>
    </div>
  );

  const getOccupiedSeats = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `/api/booking/seats/${selectedTime.showId}`,
      );

      if (data.success) {
        setOccupiedSeats(data.occupiedSeats);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.log(error.message);
    }
  }, [axios, selectedTime]);

  const getSmartOptions = useCallback(async () => {
    try {
      const groupSize = Math.max(1, selectedSeats.length || 2);
      const [{ data: seatData }, { data: priceData }] = await Promise.all([
        axios.get(`/api/booking/recommend-seats/${selectedTime.showId}?groupSize=${groupSize}&preference=CENTER`),
        axios.get(`/api/booking/pricing/${selectedTime.showId}?seatCount=${Math.max(1, selectedSeats.length)}`),
      ]);
      if (seatData.success) setRecommendations(seatData.recommendations);
      if (priceData.success) setPricing(priceData.pricing);
    } catch (error) { console.error("Smart seat options failed", error); }
  }, [axios, selectedSeats.length, selectedTime]);

  const bookTIckets = async () => {
    try {
      if (!user) {
        toast.error("Please login to book tickets");
        navigate("/login");
        return;
      }
      if (!selectedSeats.length) {
        return toast.error("Please select at least one seat");
      }

      const { data } = await axios.post(
        "/api/booking/create",
        { showId: selectedTime.showId, selectedSeats },
        { headers: { Authorization: `Bearer ${await getToken()}` } },
      );

      if (data.success) {
        toast.success(data.message);
        navigate("/my-bookings");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.log(error.message);
    }
  };

  useEffect(() => {
    getShow();
  }, [getShow]);

  useEffect(() => {
    if (selectedTime) {
      getOccupiedSeats();
      getSmartOptions();
    }
  }, [getOccupiedSeats, getSmartOptions, selectedTime]);

  return show ? (
    <div className="flex flex-col md:flex-row px-6 md:px-16 lg:px-40 xl:px-44 py-30 md:pt-50">
      {/* Available Timings */}
      <div className="w-60 bg-primary/10 border border-primary/20 rounded-lg py-10 h-max md:sticky md:top-30">
        <p className="text-lg font-semibold px-6">AVAILABLE TIMINGS</p>
        <div className="mt-5 space-y-1">
          {(show.dateTime[date] || []).map((item) => (
            <div
              key={item.time}
              onClick={() => setSelectedTime(item)}
              className={`flex items-center gap-2 px-6 py-2 w-max rounded-r-md cursor-pointer transition ${
                selectedTime?.time === item.time
                  ? "bg-primary text-white"
                  : "hover:bg-primary/20"
              }`}
            >
              <ClockIcon className="w-4 h-4" />
              <p className="text-sm">{ISOTimeFormat(item.time)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Seats Layout */}
      <div className="relative flex-1 flex flex-col items-center max-md:mt-16">
        <BlurCircle top="-100px" left="-100px" />
        <BlurCircle bottom="0" right="0" />
        <h1 className="text-2xl font-semibold mb-4">SELECT YOUR SEAT</h1>
        <img src={assets.screenImage} alt="SCREEN" />
        <p className="text-gray-400 text-sm mb-6">SCREEN TIME</p>

        <div className="flex flex-col items-center mt-10 text-xs text-gray-300">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-8 md:gap-2 mb-6">
            {groupRows[0].map((row) => renderSeats(row))}
          </div>
          <div className="grid grid-cols-2 gap-11">
            {groupRows.slice(1).map((group, index) => (
              <div key={index}>{group.map((row) => renderSeats(row))}</div>
            ))}
          </div>
        </div>

        {selectedTime && <div className="w-full max-w-2xl mt-10 grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><p className="text-sm font-semibold">Smart seat picks</p><div className="flex flex-wrap gap-2 mt-3">{recommendations.slice(0,3).map((option) => <button key={option.seats.join('-')} onClick={() => setSelectedSeats(option.seats)} className="px-3 py-2 rounded-xl bg-primary/10 border border-primary/30 text-left"><span className="block text-primary text-xs">{option.label}</span><span>{option.seats.join(', ')}</span></button>)}</div></div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"><p className="text-sm font-semibold">Live price</p><p className="text-3xl font-bold mt-2">₹{pricing?.total ?? 0}</p><p className="text-xs text-gray-400 mt-2">{pricing?.occupancy ?? 0}% occupied · {pricing?.adjustments?.map((item) => item.label).join(' · ') || 'Standard price'}</p></div>
        </div>}

        <button
          onClick={bookTIckets}
          className="flex items-center gap-1 mt-20 px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-full font-medium cursor-pointer active:scale-95"
        >
          Proceed To Checkout
          <ArrowRightIcon strokeWidth={3} className="w-4 h-4" />
        </button>
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default SeatLayout;
