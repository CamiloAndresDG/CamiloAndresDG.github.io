import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Github, Linkedin, Mail, ChevronDown, ExternalLink, Code2, MapPin, Dumbbell, Music, Palette, Plane, Camera, Code, Heart, ChefHat, Rocket, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from './hooks/useTheme';
import Map from './components/Map';
import Footer from './components/Footer';
import Header from './components/Header';
import AnimatedSection from './components/AnimatedSection';
import ImageCarousel from './components/ImageCarousel';
import ScrollFloatText from './components/ScrollFloatText';
import ProfileCard from './components/ProfileCard';
import { getImagesFromFolder, createImageObject } from './utils/imageUtils';

function BackgroundAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const timeRef = useRef(0);
  const rafRef = useRef<number>();
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    radius: number;
    baseX: number;
    baseY: number;
    density: number;
    speed: number;
    angle: number;
  }>>([]);
  const prefersReducedMotion = useReducedMotion();
  const { theme } = useTheme();
  // Read fresh on every animation frame instead of retriggering the mount
  // effect below, so the canvas re-tints immediately on theme toggle.
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      const container = canvas.parentElement;
      if (!container) return;
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
    };

    const init = () => {
      handleResize();
      particlesRef.current = [];

      // Capped so the O(n²) line-connect pass below stays cheap on large
      // or high-DPI viewports instead of scaling unbounded with area.
      const numberOfParticles = Math.min((canvas.width * canvas.height) / 9000, 90);
      for (let i = 0; i < numberOfParticles; i++) {
        const radius = Math.random() * 2 + 1;
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particlesRef.current.push({
          x,
          y,
          radius,
          baseX: x,
          baseY: y,
          density: Math.random() * 100 + 10,
          speed: Math.random() * 0.3 + 0.3,
          angle: Math.random() * Math.PI * 5
        });
      }
    };

    // slate-400 on the dark canvas, slate-500 on the light one — both hold
    // ~3:1 contrast against their background without overpowering the text.
    const particleRGB = () => (themeRef.current === 'dark' ? '148, 163, 184' : '100, 116, 139');

    const connect = () => {
      const rgb = particleRGB();
      const lineColor = (distance: number) => `rgba(${rgb}, ${1 - distance / 120})`;

      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i; j < particlesRef.current.length; j++) {
          const dx = particlesRef.current[i].x - particlesRef.current[j].x;
          const dy = particlesRef.current[i].y - particlesRef.current[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            ctx.beginPath();
            ctx.strokeStyle = lineColor(distance);
            ctx.lineWidth = 1;
            ctx.moveTo(particlesRef.current[i].x, particlesRef.current[i].y);
            ctx.lineTo(particlesRef.current[j].x, particlesRef.current[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      timeRef.current += 0.005;

      particlesRef.current.forEach(particle => {
        particle.angle += particle.speed * 0.005;
        const moveRadius = 30;
        const autoX = particle.baseX + Math.cos(particle.angle) * moveRadius;
        const autoY = particle.baseY + Math.sin(particle.angle) * moveRadius;

        const dx = mouseRef.current.x - autoX;
        const dy = mouseRef.current.y - autoY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const forceDirectionX = dx / distance;
        const forceDirectionY = dy / distance;
        const maxDistance = 100;
        const force = (maxDistance - distance) / maxDistance;
        const directionX = forceDirectionX * force * particle.density;
        const directionY = forceDirectionY * force * particle.density;

        if (distance < maxDistance) {
          particle.x = autoX - directionX;
          particle.y = autoY - directionY;
        } else {
          particle.x = autoX;
          particle.y = autoY;
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(${particleRGB()}, 0.8)`;
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      connect();
      rafRef.current = requestAnimationFrame(animate);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current.forEach(particle => {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${particleRGB()}, 0.8)`;
        ctx.arc(particle.baseX, particle.baseY, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      connect();
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = event.clientX - rect.left;
      mouseRef.current.y = event.clientY - rect.top;
    };

    const handleClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;

      // Crear líneas de explosión
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Dibujar líneas de explosión
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        const length = 50 + Math.random() * 50;
        
        ctx.beginPath();
        ctx.moveTo(clickX, clickY);
        ctx.lineTo(
          clickX + Math.cos(angle) * length,
          clickY + Math.sin(angle) * length
        );
        ctx.strokeStyle = themeRef.current === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(30, 41, 59, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Efecto en partículas
      particlesRef.current.forEach(particle => {
        const dx = clickX - particle.x;
        const dy = clickY - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 300) {
          const angle = Math.atan2(dy, dx);
          const force = 5000 / (distance + 1);
          
          particle.x = clickX + Math.cos(angle) * (distance + force);
          particle.y = clickY + Math.sin(angle) * (distance + force);
          particle.speed = Math.random() * 0.8 + 0.4;
          particle.angle = angle;
          particle.baseX = particle.x;
          particle.baseY = particle.y;
        }
      });
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      } else if (!prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    if (!prefersReducedMotion) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('click', handleClick);
    }

    init();
    if (prefersReducedMotion) {
      drawStaticFrame();
    } else {
      animate();
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // `theme` is included so the reduced-motion static frame redraws in the
    // new tint on toggle; the live loop already re-tints every frame via
    // themeRef without needing this effect to rerun.
  }, [prefersReducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full bg-white dark:bg-gray-900"
    />
  );
}

function App() {
  const { t, i18n } = useTranslation();
  const isMachineTranslated = i18n.language.startsWith('de') || i18n.language.startsWith('fr');
  const prefersReducedMotion = useReducedMotion();
  const [interestImages, setInterestImages] = useState<{
    [key: string]: Array<{ url: string; alt: string; description: string; }>;
  }>({});

  useEffect(() => {
    const loadImages = async () => {
      const categories = ['hobbies', 'interests', 'passions'];
      const images: { [key: string]: Array<{ url: string; alt: string; description: string; }> } = {};

      for (const category of categories) {
        const imageUrls = await getImagesFromFolder(category);
        images[category] = imageUrls.map(url => createImageObject(url, category));
      }

      setInterestImages(images);
    };

    loadImages();
  }, []);

  const interests = useMemo(() => [
    {
      category: t('interests.hobbies.title'),
      icon: <Dumbbell className="w-8 h-8" />,
      items: [
        { name: t('interests.hobbies.sports'), icon: <Dumbbell className="w-4 h-4" /> },
        { name: t('interests.hobbies.music'), icon: <Music className="w-4 h-4" /> },
        { name: t('interests.hobbies.painting'), icon: <Palette className="w-4 h-4" /> }
      ],
      description: t('interests.hobbies.description'),
      images: interestImages['hobbies'] || []
    },
    {
      category: t('interests.interests.title'),
      icon: <Heart className="w-8 h-8" />,
      items: [
        { name: t('interests.interests.photography'), icon: <Camera className="w-4 h-4" /> },
        { name: t('interests.interests.cooking'), icon: <ChefHat className="w-4 h-4" /> },
        { name: t('interests.interests.traveling'), icon: <Plane className="w-4 h-4" /> }
      ],
      description: t('interests.interests.description'),
      images: interestImages['interests'] || []
    },
    {
      category: t('interests.passions.title'),
      icon: <Rocket className="w-8 h-8" />,
      items: [
        { name: t('interests.passions.programming'), icon: <Code className="w-4 h-4" /> },
        { name: t('interests.passions.dataScience'), icon: <Code2 className="w-4 h-4" /> },
        { name: t('interests.passions.aeronautic'), icon: <Plane className="w-4 h-4" /> },
        { name: t('interests.passions.astronomy'), icon: <Rocket className="w-4 h-4" /> }
      ],
      description: t('interests.passions.description'),
      images: interestImages['passions'] || []
    }
  ], [t, interestImages]);

  useEffect(() => {
    // Section navigation is handled by Header's scrollToSection; this only
    // covers stray in-page "#anchor" links elsewhere in the content.
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(this: HTMLAnchorElement, e: Event) {
        e.preventDefault();
        const href = this.getAttribute('href');
        if (href && href !== '#') {
          document.querySelector(href)?.scrollIntoView({
            behavior: 'smooth'
          });
        }
      });
    });
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      
      <section id="home" className="relative min-h-screen flex items-center justify-center pt-16">
        <BackgroundAnimation />
        <motion.div 
          className="relative max-w-4xl mx-auto px-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <ScrollFloatText as="h1" className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-balance text-gray-900 dark:text-white mb-8">
            Camilo Andres Diaz Gomez
          </ScrollFloatText>
          
          <motion.p
            className="text-xl text-gray-700 dark:text-white/90 mb-8 leading-relaxed max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            dangerouslySetInnerHTML={{ __html: t('intro.title') }}
          />

          {isMachineTranslated && (
            <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xl mx-auto mb-8" role="note">
              {t('header.translationNotice')}
            </p>
          )}

          <motion.hr 
            className="w-32 mx-auto border-gray-300 dark:border-gray-600 mb-8"
            initial={{ width: 0 }}
            animate={{ width: "8rem" }}
            transition={{ duration: 0.8, delay: 0.8 }}
          />
          
          <motion.div
            className="flex justify-center gap-8 mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1 }}
          >
            <motion.a
              href="https://github.com/CamiloAndresDG"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="social-icon github"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Github size={28} />
            </motion.a>
            <motion.a
              href="https://www.linkedin.com/in/camiloandresdg/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="social-icon linkedin"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Linkedin size={28} />
            </motion.a>
            <motion.a
              href="mailto:camiloandres2288@hotmail.com"
              aria-label="Email"
              className="social-icon email"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Mail size={28} />
            </motion.a>
            <motion.a
              href="https://calendly.com/camiloandres2288/30min"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Calendly"
              className="social-icon calendly"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Calendar size={28} />
            </motion.a>
          </motion.div>

          <motion.button
            onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })}
            className="mt-12 p-2 rounded-full text-gray-400 hover:text-gray-900 dark:text-white/60 dark:hover:text-white transition-colors"
            aria-label={t('header.about')}
            animate={prefersReducedMotion ? {} : { y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: prefersReducedMotion ? 0 : Infinity }}
          >
            <ChevronDown size={36} />
          </motion.button>
        </motion.div>
      </section>

      <motion.section 
        id="about" 
        className="py-20 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto px-4">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
            {t('about.title')}
          </ScrollFloatText>
          <motion.div 
            className="bg-white dark:bg-gray-700 shadow-lg rounded-lg p-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row items-center gap-8">
              <motion.div 
                className="md:w-64 flex-shrink-0"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <div className="sticky top-24 flex items-center justify-center h-full">
                  <ProfileCard
                    imageUrl="https://avatars.githubusercontent.com/u/60698278?v=4"
                    name="Camilo Diaz"
                    role="Data Engineer & ML Specialist"
                  />
                </div>
              </motion.div>
              <motion.div 
                className="flex-grow"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <div className="prose prose-lg dark:prose-invert">
                  <motion.p 
                    className="text-gray-700 dark:text-gray-300 mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    viewport={{ once: true }}
                  >
                    {t('about.greeting')}
                  </motion.p>
                  <motion.p 
                    className="text-gray-700 dark:text-gray-300 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    viewport={{ once: true }}
                  >
                    {t('about.description1')}
                  </motion.p>
                  <motion.p 
                    className="text-gray-700 dark:text-gray-300 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    viewport={{ once: true }}
                    dangerouslySetInnerHTML={{ __html: t('about.description2') }}
                  />
                  <motion.p 
                    className="text-gray-700 dark:text-gray-300"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    viewport={{ once: true }}
                    dangerouslySetInnerHTML={{ __html: t('about.description3') }}
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      <motion.section 
        id="experience" 
        className="py-20 bg-white dark:bg-gray-900"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto px-4">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
            {t('experience.title')}
          </ScrollFloatText>
          <div className="space-y-12">
            {[
              {
                company: "Ultra Tendency",
                logo: "/images/logos/ultra-tendency.jpg",
                website: "https://ultratendency.com/",
                title: t('experience.ultraTendency.title'),
                period: t('experience.ultraTendency.period'),
                description: t('experience.ultraTendency.description'),
                tags: ["Databricks", "Azure", "Python", "PySpark", "Spark"]
              },
              {
                company: "Qaracter",
                logo: "/images/logos/qaracter.jpg",
                website: "https://www.qaracter.com/",
                title: t('experience.qaracter.title'),
                period: t('experience.qaracter.period'),
                description: t('experience.qaracter.description'),
                tags: ["Alteryx", "Tableau", "SQL", "Microsoft SQL Server", "Python"]
              },
              {
                company: "Publicis Sapient",
                logo: "/images/logos/publicis-sapient.png",
                website: "https://www.publicissapient.com/",
                title: t('experience.publicis.title'),
                period: t('experience.publicis.period'),
                description: t('experience.publicis.description'),
                tags: ["Python", "PySpark", "Spark", "Databricks", "Azure", "SQL", "Microsoft SQL Server", "NoSQL"]
              },
              {
                company: "EY",
                logo: "/images/logos/ey.png",
                website: "https://www.ey.com/",
                title: t('experience.ey.title'),
                period: t('experience.ey.period'),
                description: t('experience.ey.description'),
                tags: ["Python", "R", "PySpark", "SQL", "PostgreSQL", "NoSQL", "GIS", "Machine Learning", "Deep Learning", "Databricks", "Azure", "Power BI"]
              }
            ].map((job, index) => (
              <motion.div 
                key={job.company}
                className="flex gap-6"
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                viewport={{ once: true }}
              >
                <motion.div
                  className="flex-shrink-0"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                >
                  <a
                    href={job.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 flex items-center justify-center bg-white rounded-lg"
                  >
                    <img
                      src={job.logo}
                      alt={job.company}
                       className="w-10 h-10 object-contain"
                  />
                  </a>
                </motion.div>
              <div>
                  <motion.h3
                    className="text-xl font-medium text-gray-900 dark:text-white"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.08 + 0.1 }}
                    viewport={{ once: true }}
                  >
                    {job.title}
                  </motion.h3>
                  <motion.p
                    className="text-gray-600 dark:text-gray-400 mb-2"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.08 + 0.15 }}
                    viewport={{ once: true }}
                  >
                    {job.period}
                  </motion.p>
                  <motion.p
                    className="text-gray-600 dark:text-gray-400 mb-3"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.08 + 0.2 }}
                    viewport={{ once: true }}
                  >
                    {job.description}
                  </motion.p>
                  <motion.div
                    className="flex flex-wrap gap-2"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.08 + 0.25 }}
                    viewport={{ once: true }}
                  >
                    {job.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section
        id="certifications"
        className="py-20 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
            {t('certifications.title')}
          </ScrollFloatText>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[
              {
                title: t('certifications.databricksGenAiAssociate.title'),
                issuer: t('certifications.databricksGenAiAssociate.issuer'),
                link: 'https://credentials.databricks.com/0c1d21ec-0dfd-477f-bea8-49a98dee279c#acc.Qw72L3a1',
                badge: '/images/badges/databricks-genai-engineer-associate.png'
              },
              {
                title: t('certifications.claudeCertifiedAssociateFoundations.title'),
                issuer: t('certifications.claudeCertifiedAssociateFoundations.issuer'),
                link: 'https://www.credly.com/badges/b9ca7383-9944-4c18-b86b-97387112e420/linked_in_profile',
                badge: 'https://images.credly.com/images/a6387cbd-5ac1-4894-833a-da2cbc28587e/blob'
              },
              {
                title: t('certifications.azureDatabricksDataEngineerAssociate.title'),
                issuer: t('certifications.azureDatabricksDataEngineerAssociate.issuer'),
                link: 'https://learn.microsoft.com/en-gb/users/camiloandrsdazgmez-7860/credentials/d094d668e7ceb8bb?ref=https%3A%2F%2Fwww.linkedin.com%2F',
                badge: 'https://learn.microsoft.com/en-us/media/learn/certification/badges/microsoft-certified-associate-badge.svg'
              },
              {
                title: t('certifications.databricksMlAssociate.title'),
                issuer: t('certifications.databricksMlAssociate.issuer'),
                link: 'https://credentials.databricks.com/6773e831-c0b5-4c95-8e74-10e7d52ecad2#acc.3VbhDkJX',
                badge: 'https://templates.images.credential.net/17613125958860966833828796654833.png'
              },
              {
                title: t('certifications.databricksProfessional.title'),
                issuer: t('certifications.databricksProfessional.issuer'),
                link: 'https://www.credential.net/049cb8d4-be22-477d-aefd-3617d76dadd2#acc.wA6JXmDF',
                badge: 'https://templates.images.credential.net/17613142169854613128812680335273.png'
              },
              {
                title: t('certifications.databricksAssociate.title'),
                issuer: t('certifications.databricksAssociate.issuer'),
                link: 'https://credentials.databricks.com/c5ed2531-59cd-432d-9787-cba926b95063#acc.uc6rf2U9',
                badge: 'https://templates.images.credential.net/17613128948123067507712718351377.png'
              },
              {
                title: t('certifications.azureFundamentals.title'),
                issuer: t('certifications.azureFundamentals.issuer'),
                link: 'https://learn.microsoft.com/en-us/users/camiloandrsdazgmez-7860/credentials/7ce07c410f9b8aa0?ref=https%3A%2F%2Fwww.linkedin.com%2F',
                badge: 'https://learn.microsoft.com/en-us/media/learn/certification/badges/microsoft-certified-fundamentals-badge.svg'
              },
              {
                title: t('certifications.linguaskill.title'),
                issuer: t('certifications.linguaskill.issuer'),
                link: 'https://www.cambridgeenglish.org/es/exams-and-tests/',
                badge: '/images/badges/linguaskill.png',
                whiteBackground: true
              }
            ].map((certification, index) => (
              <motion.a
                key={certification.title}
                href={certification.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
              >
                <div className="flex flex-col items-center text-center h-full">
                  <div className={`mb-5 rounded-lg w-full min-h-[10rem] flex items-center justify-center ${certification.whiteBackground ? 'bg-white p-3' : ''}`}>
                    <img
                      src={certification.badge}
                      alt={certification.title}
                      className="h-32 md:h-36 w-auto object-contain mx-auto"
                      loading="lazy"
                    />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    {certification.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {certification.issuer}
                  </p>
                  <span className="mt-auto inline-flex items-center text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {t('certifications.viewCertification')}
                    <ExternalLink size={16} className="ml-2" />
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section 
        id="latest_project" 
        className="py-20 bg-white dark:bg-gray-900"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
            {t('projects.featured.title')}
          </ScrollFloatText>
          <motion.div 
            className="flex flex-col md:flex-row gap-8 items-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <motion.div 
              className="md:w-1/2"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <img
                src="/images/projects/kivvo.png"
                alt="Kivvo landing page"
                className="rounded-lg shadow-xl w-full"
                loading="lazy"
              />
            </motion.div>
            <motion.div 
              className="md:w-1/2"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <motion.h3 
                className="text-2xl font-medium text-gray-900 dark:text-white mb-4"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                viewport={{ once: true }}
              >
                {t('projects.kivvo.title')}
              </motion.h3>
              <motion.p 
                className="text-gray-700 dark:text-gray-300 mb-6"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
                viewport={{ once: true }}
              >
                {t('projects.kivvo.description')}
              </motion.p>
              <div className="flex flex-wrap gap-2 mb-6">
                {['Next.js', 'TypeScript', 'Hono', 'Supabase', 'Cloudflare'].map((tag) => (
                  <span key={tag} className="tag-pill">
                    {tag}
                  </span>
                ))}
              </div>
              <motion.a 
                href="https://kivvo-web.camiloandres2288.workers.dev"
                className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {t('projects.visitWebsite')} <ExternalLink size={16} className="ml-2" />
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      <motion.section 
        id="projects" 
        className="py-20 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-6xl mx-auto px-4">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
            {t('projects.title')}
          </ScrollFloatText>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: t('projects.climateloop.title'),
                description: t('projects.climateloop.description'),
                github: "https://github.com/climateloop/technical-evaluation",
                icon: "https://raw.githubusercontent.com/climateloop/technical-evaluation/main/docs/assets/climateloop_transparent.png",
                tags: [
                  t('projects.tags.climateloop.python'),
                  t('projects.tags.climateloop.ml'),
                  t('projects.tags.climateloop.ai'),
                  t('projects.tags.climateloop.iot'),
                  t('projects.tags.climateloop.climate'),
                  t('projects.tags.climateloop.cloudml'),
                  t('projects.tags.climateloop.alerts'),
                  t('projects.tags.climateloop.cv')
                ]
              },
              {
                title: t('projects.portfolio.title'),
                description: t('projects.portfolio.description'),
                github: "https://github.com/CamiloAndresDG/CamiloAndresDG.github.io",
                icon: "/LogoPortafolio.png",
                tags: [
                  t('projects.tags.portfolio.react'),
                  t('projects.tags.portfolio.typescript'),
                  t('projects.tags.portfolio.tailwind'),
                  t('projects.tags.portfolio.framer'),
                  t('projects.tags.portfolio.i18n'),
                  t('projects.tags.portfolio.responsive')
                ]
              },
              {
                title: t('projects.seniortraining.title'),
                description: t('projects.seniortraining.description'),
                github: "https://github.com/CamiloAndresDG/SeniorTrAIning",
                icon: "https://raw.githubusercontent.com/CamiloAndresDG/SeniorTrAIning/main/img/logoF.png",
                tags: [
                  t('projects.tags.seniortraining.python'),
                  t('projects.tags.seniortraining.ml'),
                  t('projects.tags.seniortraining.gamification'),
                  t('projects.tags.seniortraining.health'),
                  t('projects.tags.seniortraining.ethics')
                ]
              },
              {
                title: t('projects.vocalmind.title'),
                description: t('projects.vocalmind.description'),
                github: "https://github.com/CamiloAndresDG/VocalMind",
                icon: "https://raw.githubusercontent.com/CamiloAndresDG/VocalMind/main/VocalMind_Icon.png",
                tags: [
                  t('projects.tags.vocalmind.python'),
                  t('projects.tags.vocalmind.ml'),
                  t('projects.tags.vocalmind.audio'),
                  t('projects.tags.vocalmind.data'),
                  t('projects.tags.vocalmind.health')
                ]
              },
              {
                title: t('projects.neuralcrime.title'),
                description: t('projects.neuralcrime.description'),
                github: "https://github.com/CamiloAndresDG/Crime_Prediction_LA",
                liveUrl: "https://neuralcrime.vercel.app/",
                liveUrlLabel: "View Web",
                icon: "https://raw.githubusercontent.com/CamiloAndresDG/Crime_Prediction_LA/main/Neural_Crime_Icon.png",
                tags: [
                  t('projects.tags.neuralcrime.python'),
                  t('projects.tags.neuralcrime.pyspark'),
                  t('projects.tags.neuralcrime.spark'),
                  t('projects.tags.neuralcrime.pipeline'),
                  t('projects.tags.neuralcrime.etl'),
                  t('projects.tags.neuralcrime.ml'),
                  t('projects.tags.neuralcrime.analysis'),
                  t('projects.tags.neuralcrime.prediction'),
                  t('projects.tags.neuralcrime.safety')
                ]
              },
              {
                title: t('projects.niote.title'),
                description: t('projects.niote.description'),
                github: "https://github.com/CamiloAndresDG/NIOTE",
                icon: "https://raw.githubusercontent.com/CamiloAndresDG/NIOTE/master/NIOTE_Icon.png",
                tags: [
                  t('projects.tags.niote.python'),
                  t('projects.tags.niote.sql'),
                  t('projects.tags.niote.ml'),
                  t('projects.tags.niote.iot'),
                  t('projects.tags.niote.climate'),
                  t('projects.tags.niote.simulation')
                ]
              },
              {
                title: t('projects.aereousb.title'),
                description: t('projects.aereousb.description'),
                github: "https://github.com/CamiloAndresDG/AereoUSB",
                icon: "https://raw.githubusercontent.com/CamiloAndresDG/AereoUSB/main/AereoUSB_Icon.png",
                tags: [
                  t('projects.tags.aereousb.java'),
                  t('projects.tags.aereousb.structures'),
                  t('projects.tags.aereousb.management')
                ]
              }
            ].map((project, index) => (
              <motion.div
                key={project.title}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: Math.min(index, 3) * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="relative h-64 w-full bg-gray-100 dark:bg-gray-600 p-4 flex items-center justify-center">
                  <div className="w-full h-full flex items-center justify-center">
                    <img
                      src={project.icon}
                      alt={`${project.title} icon`}
                      className="w-full h-full object-contain"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "https://raw.githubusercontent.com/CamiloAndresDG/SeniorTrAIning/main/img/logoF.png";
                      }}
                    />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-4">{project.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">{project.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-4 flex-wrap">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                      >
                        {project.liveUrlLabel}
                        <ExternalLink size={14} className="ml-1" />
                      </a>
                    )}
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    >
                      {t('projects.viewOnGithub')}
                      <ExternalLink size={14} className="ml-1" />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <AnimatedSection delay={0.6}>
        <motion.section 
          id="interests" 
          className="py-20 bg-white dark:bg-gray-900"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
        <div className="max-w-6xl mx-auto px-4">
            <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight text-center mb-16 text-gray-900 dark:text-white">
              {t('interests.title')}
            </ScrollFloatText>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {interests.map((interest, index) => (
                <div
                  key={interest.category}
                  className="relative overflow-hidden rounded-xl bg-white dark:bg-gray-700 shadow-lg group"
                >
                  {interest.images.length > 0 && (
                    <ImageCarousel 
                      images={interest.images.map(img => ({
                        ...img,
                        alt: interest.category,
                        description: undefined
                      }))}
                      height="h-48"
                      interval={4000}
                    />
                  )}
                  <div className="p-6">
                    <p 
                      className="text-gray-600 dark:text-gray-300 mb-4"
                      dangerouslySetInnerHTML={{ __html: interest.description }}
                    />
                    <div className="flex flex-wrap gap-2">
                      {interest.items.map((item, itemIndex) => (
                        <span key={itemIndex} className="tag-pill">
                          <span className="inline-flex items-center gap-1">
                            {item.icon}
                            {item.name}
                          </span>
                        </span>
                      ))}
                      </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        </motion.section>
      </AnimatedSection>

      <motion.section 
        id="contact" 
        className="py-20 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <ScrollFloatText as="h2" className="text-3xl font-semibold tracking-tight mb-8">
            {t('contact.title')}
          </ScrollFloatText>
          <motion.p 
            className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {t('contact.description')}{' '}
            <motion.a 
              href="mailto:camiloandres2288@hotmail.com"
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              camiloandres2288@hotmail.com
            </motion.a>
          </motion.p>
          <motion.div 
            className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <motion.a 
              href="https://github.com/CamiloAndresDG"
              className="inline-flex items-center px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Github size={20} className="mr-2" />
              GitHub
            </motion.a>
            <motion.a 
              href="https://www.linkedin.com/in/camiloandresdg/"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Linkedin size={20} className="mr-2" />
              LinkedIn
            </motion.a>
            <motion.a 
              href="https://calendly.com/camiloandres2288/30min"
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Calendar size={20} className="mr-2" />
              Calendly
            </motion.a>
          </motion.div>
          <div className="flex items-center justify-center text-gray-600 dark:text-gray-300 mb-4">
            <MapPin size={20} className="mr-2" />
            <span>{t('contact.location')}</span>
          </div>
          {/* overflow-hidden contains Leaflet's internal zoom-proxy element,
              whose transform otherwise expands the page's scrollable width
              on mobile viewports. */}
          <div className="mb-8 rounded-lg overflow-hidden">
            <Map />
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}

export default App;
