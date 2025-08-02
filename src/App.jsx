import React, { useState, useEffect } from "react";
import { Search, Volume2, ChevronRight, Book, Loader2, ArrowLeft, Play, Pause, X, Moon, Sun, Heart } from "lucide-react";

const QuranFinder = () => {
  const [surahs, setSurahs] = useState([]);
  const [filteredSurahs, setFilteredSurahs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [surahDetails, setSurahDetail] = useState(null);
  const [showVerses, setShowVerses] = useState(false);
  const [playing, setPlaying] = useState(null);
  const [audioRef, setAudioRef] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [playingVerse, setPlayingVerse] = useState(null);
  const [activeQari, setActiveQari] = useState("01");
  const [darkMode, setDarkMode] = useState(false);
  const [bookMarks, setBookMarks] = useState([]);
  //COLOR SCHEME base on dark mode!

  const colors = darkMode
    ? {
        primary: "bg-emerald-800",
        primaryHover: "bg-emerald-700",
        primaryText: "text-emerald-400",
        secondary: "bg-gray-800",
        secondaryHover: "bg-gray-700",
        bg: "bg-gray-900",
        cardBg: "bg-gray-800",
        textPrimary: "text-gray-100",
        textSecondary: "text-gray-300",
        textTertiary: "text-gray-400",
        border: "border-gray-700",
        highlight: "bg-emerald-900",
        arabic: "text-amber-400",
      }
    : {
        primary: "bg-emerald-600",
        primaryHover: "bg-emerald-700",
        primaryText: "text-emerald-600",
        secondary: "bg-amber-50",
        secondaryHover: "bg-amber-100",
        bg: "bg-amber-50",
        cardBg: "bg-white",
        textPrimary: "text-gray-900",
        textSecondary: "text-gray-600",
        textTertiary: "text-gray-500",
        border: "border-amber-100",
        highlight: "bg-emerald-50",
        arabic: "text-amber-800",
      };

  // Load bookmarks from local Storage
  useEffect(() => {
    const savedBookmarks = localStorage.getItem("quranBookmarks");
    if (savedBookmarks) {
      setBookMarks(JSON.parse(savedBookmarks));
    }
    // check for saved theme preference
    const savedTheme = localStorage.getItem("quranTheme");
    if (savedTheme === "dark") {
      setDarkMode(true); // set dark mode if saved
    }
  }, []);
  // save bookmark to localStorage
  useEffect(() => {
    localStorage.setItem("quranBookmarks", JSON.stringify(bookMarks));
  }, [bookMarks]);

  // save theme reference
  useEffect(() => {
    localStorage.setItem("quranTheme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // ambil data dari Api
  useEffect(() => {
    const fetchSurahs = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://equran.id/api/v2/surat");
        const data = await response.json();
        if (data.code === 200) {
          setSurahs(data.data);
          setFilteredSurahs(data.data);
        } else {
          throw new Error("Gagagl mengambil data surah");
        }
      } catch (error) {
        console.error(error);
        setError("Terjadi kesalahan saat mengambil data, silakan coba lagi nanti");
      } finally {
        setLoading(false);
      }
    };
    fetchSurahs();
  }, []);
  // handle Search
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredSurahs(surahs);
    } else {
      const filtered = surahs.filter((surah) => surah.namaLatin.toLowerCase().includes(searchTerm.toLowerCase()) || surah.arti.toLowerCase().includes(searchTerm.toLowerCase()) || surah.nomor.toString().includes(searchTerm));
      setFilteredSurahs(filtered);
    }
  }, [searchTerm, surahs]);
};

// stop any playing audio when unmounted
useEffect(() => {
  return () => {
    if (audioRef) {
      audioRef.pause();
      audioRef.pause();
    }
  };
}, []);

// fetch surah detail dengan ayat
const fetchSurahDetail = async (nomor) => {
  try {
    setLoadingDetail(true);
    const response = await fetch(`https://equran.id/api/v2/surat/${nomor}`);
    const data = await response.json();
    if (data.code === 200 && data.data) {
      setSurahDetail(data.data);
    } else {
      throw new Error("Gagal mengambil data surah");
    }
  } catch (error) {
    console.error(error);
    setError("Terjadi kesalahan saat mengambil data, silakan coba lagi nanti");
  } finally {
    setLoadingDetail(false);
  }
};

const playAudio = (surahId, audioVersion) => {
  if (audioRef) {
    audioRef.pause();
  }
  const surah = surahs.find((s) => s.nomor === surahId);
  if (surah && surah.audioFull) {
    const audio = new Audio(surah.audioFull[audioVersion]);
    audio.play();
    setAudioRef(audio);
    setPlaying({ surahId, audioVersion });

    audio.onended = () => {
      setPlaying(null);
    };
  }
};

// handle audio play for spesific verse
const playVerseAudio = (nomorAyat, audioUrl) => {
  if (AudioRef) {
    audioRef.pause();
  }
  const audio = new Audio(audioUrl);
  audio.play();
  setAudioRef(audio);
  setPlayingVerse(nomorAyat);
  audio.onended = () => {
    setPlayingVerse(null);
  };
};

// handle surah selection
const handleSelectedSurah = (surah) => {
  setSelectedSurah(surah);
  fetchSurahDetail(surah.nomor);
};

// handle back to list
const handleBackToList = () => {
  stopAudio();
  setSelectedSurah(null);
  setSurahDetail(null);
  setShowVerses(false);
};

// handle back to surah detail
const handleBackToSurahDetail = () => {
  stopAudio();
  setShowVerses(false);
};

// handle showing verses
const handleShowVerses = () => {
  setShowVerses(true);
};

// tooggle dark mode
const toggleDarkMode = () => {
  setDarkMode(!darkMode);
};
