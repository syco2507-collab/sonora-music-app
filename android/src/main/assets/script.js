const audio = document.querySelector("#audio-player");
const player = document.querySelector(".now-playing");
const playerToggle = document.querySelector(".player-toggle");
const trackProgress = document.querySelector("#track-progress");
const nowTitle = document.querySelector("#now-title");
const nowArtist = document.querySelector("#now-artist");
const playIcon = document.querySelector(".player-play-icon");
const pauseIcon = document.querySelector(".player-pause-icon");
const fileInput = document.querySelector("#music-files");
const trackList = document.querySelector(".track-list");
const libraryEmpty = document.querySelector(".library-empty");
const searchPanel = document.querySelector(".search-panel");
const searchInput = document.querySelector(".music-search");
const searchStatus = document.querySelector(".search-status");
const onlineResults = document.querySelector(".online-results");
const onlineStatus = document.querySelector(".online-status");
const onlineList = document.querySelector(".online-list");
const cardPlayIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 7 8 5-8 5Z"/></svg>';
const cardPauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6h4v12H7zm6 0h4v12h-4Z"/></svg>';
let latestFiles = [];
let currentTrack = null;

function updatePlaybackState() {
  const isPlaying = !audio.paused;
  player.classList.toggle("is-playing", isPlaying);
  playerToggle.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  playerToggle.setAttribute("aria-pressed", String(isPlaying));
  playIcon.hidden = isPlaying;
  pauseIcon.hidden = !isPlaying;

  document.querySelectorAll(".card-play").forEach((button) => {
    const isCurrent = button.closest("[data-title]")?.dataset.title === nowTitle.textContent;
    button.innerHTML = isCurrent && isPlaying ? cardPauseIcon : cardPlayIcon;
    button.setAttribute("aria-label", `${isCurrent && isPlaying ? "Pause" : "Play"} ${button.closest("[data-title]")?.dataset.title}`);
  });

  [trackList, onlineList].forEach((list) => {
    list.querySelectorAll(".track").forEach((track) => {
      const isCurrent = track === currentTrack;
      const button = track.querySelector(".track-play");
      button.innerHTML = isCurrent && isPlaying ? cardPauseIcon : cardPlayIcon;
      button.setAttribute("aria-label", `${isCurrent && isPlaying ? "Pause" : "Play"} ${track.dataset.title}`);
    });
  });
}

async function playSelection(item) {
  const source = item.dataset.audioSrc || "audio/ambient-loop.wav";
  if (audio.src !== new URL(source, document.baseURI).href) audio.src = source;
  currentTrack = item;
  nowTitle.textContent = item.dataset.title;
  nowArtist.textContent = item.dataset.artist;
  player.hidden = false;

  if ("mediaSession" in navigator && "MediaMetadata" in window) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: item.dataset.title,
      artist: item.dataset.artist,
      album: "Sonora",
    });
  }

  try {
    await audio.play();
  } catch (error) {
    nowArtist.textContent = "Playback could not start. Tap play to try again.";
    console.error("Audio playback failed:", error);
  }
}

function addLibraryTrack(file) {
  const url = URL.createObjectURL(file);
  const title = file.name.replace(/\.[^.]+$/, "");
  const track = document.createElement("article");
  track.className = "track";
  track.dataset.title = title;
  track.dataset.artist = "Your library";
  track.dataset.audioSrc = url;

  const cover = document.createElement("div");
  cover.className = "track-cover track-cover-one";
  cover.setAttribute("aria-hidden", "true");

  const info = document.createElement("div");
  info.className = "track-info";
  const heading = document.createElement("h4");
  heading.textContent = title;
  const artist = document.createElement("p");
  artist.textContent = "Original quality • Your library";
  info.append(heading, artist);

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "track-play";
  playButton.setAttribute("aria-label", `Play ${title}`);
  playButton.innerHTML = cardPlayIcon;

  const download = document.createElement("a");
  download.className = "track-download";
  download.href = url;
  download.download = file.name;
  download.textContent = "↓";
  download.setAttribute("aria-label", `Download ${title}`);

  track.append(cover, info, playButton, download);
  return { file, track };
}

function renderLibrary() {
  trackList.replaceChildren(...latestFiles.map(({ track }) => track));
  libraryEmpty.hidden = latestFiles.length > 0;
  applySearch();
  if (currentTrack && trackList.contains(currentTrack)) updatePlaybackState();
}

function addOnlineTrack({ title, artist, audioUrl, downloadUrl, licenseUrl, licenseLabel, identifier }) {
  const track = document.createElement("article");
  track.className = "track";
  track.dataset.title = title;
  track.dataset.artist = artist;
  track.dataset.audioSrc = audioUrl;

  const cover = document.createElement("div");
  cover.className = "track-cover track-cover-two";
  cover.setAttribute("aria-hidden", "true");

  const info = document.createElement("div");
  info.className = "track-info";
  const heading = document.createElement("h4");
  heading.textContent = title;
  const artistLabel = document.createElement("p");
  artistLabel.textContent = `${artist || "Internet Archive"} · ${licenseLabel}`;
  info.append(heading, artistLabel);

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "track-play";
  playButton.setAttribute("aria-label", `Play ${title}`);
  playButton.innerHTML = cardPlayIcon;

  const download = document.createElement("a");
  download.className = "track-download";
  download.href = downloadUrl;
  download.target = "_blank";
  download.rel = "noopener noreferrer";
  download.textContent = "↓";
  download.setAttribute("aria-label", `Open download for ${title}`);
  download.title = `License: ${licenseUrl}`;

  const source = document.createElement("a");
  source.className = "track-source";
  source.href = `https://archive.org/details/${encodeURIComponent(identifier)}`;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "Source";
  source.setAttribute("aria-label", `View source and license for ${title}`);

  track.append(cover, info, playButton, download, source);
  onlineList.append(track);
}

async function loadArchiveTrack(doc) {
  const response = await fetch(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`);
  if (!response.ok) throw new Error(`Metadata lookup failed for ${doc.identifier}: ${response.status}`);
  const item = await response.json();
  const licenseUrl = item.metadata?.licenseurl;
  if (typeof licenseUrl !== "string" || !/^https?:\/\/creativecommons\.org\/(licenses\/|publicdomain\/)/i.test(licenseUrl)) {
    throw new Error(`No supported Creative Commons license for ${doc.identifier}`);
  }

  const supportedExtensions = [".mp3", ".m4a", ".ogg", ".opus", ".flac", ".wav"];
  const files = (item.files || [])
    .filter((file) => file.name && !file.private && supportedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext)))
    .sort((a, b) => supportedExtensions.findIndex((ext) => a.name.toLowerCase().endsWith(ext)) -
      supportedExtensions.findIndex((ext) => b.name.toLowerCase().endsWith(ext)));
  const file = files[0];
  if (!file) throw new Error(`No browser-playable audio file for ${doc.identifier}`);

  const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");
  const audioUrl = `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodePath(file.name)}`;
  const licenseParts = new URL(licenseUrl).pathname.split("/").filter(Boolean);
  return {
    title: item.metadata?.title || doc.title || doc.identifier,
    artist: item.metadata?.creator || doc.creator || "Internet Archive",
    audioUrl,
    downloadUrl: audioUrl,
    licenseUrl,
    licenseLabel: licenseParts.slice(-2).join(" ").toUpperCase(),
    identifier: doc.identifier,
  };
}

async function searchOnlineMusic() {
  const terms = searchInput.value.trim().replace(/["\\]/g, " ").split(/\s+/).filter(Boolean);
  const termQuery = terms.map((term) => `"${term}"`).join(" AND ");
  const params = new URLSearchParams();
  params.set("q", `${termQuery ? `(${termQuery}) AND ` : ""}mediatype:audio AND licenseurl:*`);
  params.append("fl[]", "identifier");
  params.append("fl[]", "title");
  params.append("fl[]", "creator");
  params.append("sort[]", "publicdate desc");
  params.set("rows", "8");
  params.set("page", "1");
  params.set("output", "json");

  onlineResults.hidden = false;
  onlineList.replaceChildren();
  onlineStatus.textContent = "Searching licensed audio…";
  try {
    const response = await fetch(`https://archive.org/advancedsearch.php?${params}`);
    if (!response.ok) throw new Error(`Catalog search failed: ${response.status}`);
    const result = await response.json();
    if (!Array.isArray(result.response?.docs)) throw new Error("The catalog returned an unexpected response.");
    const docs = result.response.docs;
    if (!docs.length) {
      onlineStatus.textContent = "No licensed audio matched this search.";
      return;
    }

    const settled = await Promise.allSettled(docs.map(loadArchiveTrack));
    const tracks = settled.filter((entry) => entry.status === "fulfilled").map((entry) => entry.value);
    settled.filter((entry) => entry.status === "rejected").forEach((entry) => console.warn("Skipping an unavailable or unlicensed catalog item:", entry.reason));
    tracks.forEach(addOnlineTrack);
    onlineStatus.textContent = tracks.length
      ? `${tracks.length} licensed track${tracks.length === 1 ? "" : "s"} · sorted newest first`
      : "No playable Creative Commons audio was available for these results.";
  } catch (error) {
    onlineStatus.textContent = "Online catalog unavailable. Check your connection and try again.";
    console.error("Online music search failed:", error);
  }
}

function applySearch() {
  const query = searchInput.value.trim().toLowerCase();
  let matches = 0;
  document.querySelectorAll(".playlist-card, .track").forEach((item) => {
    const text = `${item.dataset.title || ""} ${item.dataset.artist || ""}`.toLowerCase();
    const visible = !query || text.includes(query);
    item.hidden = !visible;
    if (visible) matches += 1;
  });
  libraryEmpty.hidden = latestFiles.length > 0 || Boolean(query);
  searchStatus.textContent = query
    ? `${matches} ${matches === 1 ? "match" : "matches"}`
    : "Search your playlists and library.";
}

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    const searchSelected = item.getAttribute("aria-label") === "Search";
    searchPanel.hidden = !searchSelected;
    if (searchSelected) {
      searchInput.focus();
    } else {
      searchInput.value = "";
      applySearch();
      onlineResults.hidden = true;
    }
  });
});

searchPanel.addEventListener("submit", (event) => {
  event.preventDefault();
  void searchOnlineMusic();
});
searchInput.addEventListener("input", applySearch);
document.querySelector(".online-close").addEventListener("click", () => {
  onlineResults.hidden = true;
});

document.querySelector(".add-music").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const acceptedExtensions = /\.(mp3|m4a|aac|wav|ogg|flac|opus|aiff|aif|alac|dsf|dff)$/i;
  const selectedFiles = Array.from(fileInput.files || []);
  const supported = selectedFiles.filter((file) => file.type.startsWith("audio/") || acceptedExtensions.test(file.name));
  const rejected = selectedFiles.length - supported.length;

  if (rejected) window.alert(`${rejected} file(s) were skipped because they are not recognized audio files.`);
  for (const file of supported) {
    const entry = addLibraryTrack(file);
    latestFiles.push(entry);
  }
  latestFiles.sort((a, b) => b.file.lastModified - a.file.lastModified);
  renderLibrary();
  fileInput.value = "";
});

document.querySelectorAll(".card-play").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const item = button.closest("[data-title]");
    if (item.dataset.title === nowTitle.textContent && !audio.paused) audio.pause();
    else void playSelection(item);
  });
});

trackList.addEventListener("click", (event) => {
  if (event.target.closest(".track-download")) return;
  const track = event.target.closest(".track");
  if (!track) return;
  if (track === currentTrack && !audio.paused) audio.pause();
  else void playSelection(track);
});

onlineList.addEventListener("click", (event) => {
  if (event.target.closest(".track-download, .track-source")) return;
  const track = event.target.closest(".track");
  if (!track) return;
  if (track === currentTrack && !audio.paused) audio.pause();
  else void playSelection(track);
});

playerToggle.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().catch((error) => {
      nowArtist.textContent = "Playback could not start. Tap play to try again.";
      console.error("Audio playback failed:", error);
    });
  } else {
    audio.pause();
  }
});

audio.addEventListener("play", updatePlaybackState);
audio.addEventListener("pause", updatePlaybackState);
audio.addEventListener("ended", () => {
  const queue = currentTrack?.matches(".track")
    ? currentTrack.closest(".online-list, .track-list")
    : document.querySelector(".playlist-row");
  const visibleTracks = queue
    ? [...queue.querySelectorAll(".track, .playlist-card")].filter((track) => !track.hidden)
    : [];
  const nextTrack = visibleTracks[visibleTracks.indexOf(currentTrack) + 1];

  if (nextTrack) void playSelection(nextTrack);
  else updatePlaybackState();
});
audio.addEventListener("error", () => {
  if (!audio.error) return;
  nowArtist.textContent = "This audio format is not supported by your browser.";
  console.error("Audio file could not be decoded:", audio.error.message);
});
audio.addEventListener("timeupdate", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    trackProgress.value = String((audio.currentTime / audio.duration) * 100);
  }
});
trackProgress.addEventListener("input", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = (Number(trackProgress.value) / 100) * audio.duration;
  }
});

if ("mediaSession" in navigator) {
  try {
    navigator.mediaSession.setActionHandler("play", () => audio.play());
    navigator.mediaSession.setActionHandler("pause", () => audio.pause());
  } catch (error) {
    console.warn("Media controls are not supported by this browser.", error);
  }
}

window.addEventListener("beforeunload", () => {
  for (const { track } of latestFiles) {
    URL.revokeObjectURL(track.dataset.audioSrc);
  }
});
