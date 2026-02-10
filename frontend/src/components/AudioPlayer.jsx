import React, { useState, useRef, useEffect } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export default function AudioPlayer({ broadcast, segments = [] }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeSegment, setActiveSegment] = useState(0);

  const audioUrl = broadcast?.audio_url ? `${API_BASE}${broadcast.audio_url}` : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
    };
  }, [audioUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const seek = (e) => {
    const audio = audioRef.current;
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * duration;
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const playSegment = (index) => {
    setActiveSegment(index);
    const segment = segments[index];
    if (segment?.audio_url) {
      const audio = audioRef.current;
      audio.src = `${API_BASE}${segment.audio_url}`;
      audio.play();
      setIsPlaying(true);
    }
  };

  if (!broadcast) {
    return (
      <div className="audio-player">
        <div className="empty-state">
          <div className="empty-state-icon">🎧</div>
          <p>Generate a broadcast to start listening</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="audio-player">
        <audio ref={audioRef} src={audioUrl} preload="metadata" />

        <div className="audio-player-header">
          <div className="audio-player-icon">🎙️</div>
          <div className="audio-player-info">
            <h3>{broadcast.title || 'News Briefing'}</h3>
            <p>{(() => {
              const dateStr = broadcast.created_at || broadcast.createdAt;
              if (!dateStr) return 'Today';
              const date = new Date(dateStr);
              if (isNaN(date.getTime())) return 'Today';
              return date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              });
            })()}</p>
          </div>
        </div>

        <div className="audio-controls">
          <button className="play-btn" onClick={togglePlay} disabled={!audioUrl}>
            {isPlaying ? '⏸' : '▶'}
          </button>
          <div className="progress-bar" onClick={seek}>
            <div
              className="progress-fill"
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="audio-time">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {segments.length > 0 && (
        <div className="playlist">
          <div className="playlist-header">📋 Segments</div>
          {segments.map((seg, i) => (
            <div
              key={seg.id || i}
              className={`playlist-item ${i === activeSegment ? 'active' : ''}`}
              onClick={() => playSegment(i)}
            >
              <div className="playlist-item-number">{i + 1}</div>
              <div className="playlist-item-info">
                <div className="playlist-item-title">{seg.headline}</div>
                <div className="playlist-item-meta">Voice: {seg.voice || 'nova'}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

