/**
 * Full-bleed agricultural field video background for hero.
 * Multiple free CDN sources with fallback image.
 */
export default function HeroVideo() {
  return (
    <div className="hero-video-wrap" aria-hidden>
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&q=80"
      >
        {/* Free stock field / agriculture clips */}
        <source
          src="https://cdn.coverr.co/videos/coverr-aerial-view-of-green-fields-5533/1080p.mp4"
          type="video/mp4"
        />
        <source
          src="https://videos.pexels.com/video-files/5532770/5532770-hd_1920_1080_30fps.mp4"
          type="video/mp4"
        />
      </video>
      <div className="hero-video-overlay" />
      <div className="hero-float leaf-1">🌿</div>
      <div className="hero-float leaf-2">🍃</div>
      <div className="hero-float leaf-3">🌾</div>
      <div className="hero-float leaf-4">🌱</div>
      <div className="hero-scroll-hint">
        <span />
      </div>
    </div>
  )
}
