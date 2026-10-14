import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Quote, Star } from 'lucide-react';

const testimonials = [
  {
    name: "David Chen",
    role: "Independent Contractor",
    type: "Worker",
    text: "AllahDeen Global completely transformed how I find projects. The platform is intuitive, and the quality of clients is significantly higher than other marketplaces.",
    rating: 5
  },
  {
    name: "Sarah Al-Fayed",
    role: "HR Director",
    type: "Employer",
    text: "We reduced our hiring time by 40% using the verified talent pools. The project management tools built into the platform are a game-changer for our remote teams.",
    rating: 5
  },
  {
    name: "TechSkills Academy",
    role: "Certified Partner",
    type: "Training Institute",
    text: "Integrating our courses with AllahDeen Global allowed us to reach professionals actively looking to upskill. It's a perfect ecosystem for career growth.",
    rating: 5
  },
   {
    name: "Michael Roberts",
    role: "Project Manager",
    type: "Employer",
    text: "Finding specialized electrical engineers used to take weeks. Now, I can shortlist verified candidates within hours and start communicating immediately.",
    rating: 5
  }
];

export default function Testimonials() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const xMove = useTransform(scrollYProgress, [0, 1], ["0%", "-15%"]);

  return (
    <section ref={containerRef} className="py-24 bg-gray-900 text-white overflow-hidden relative">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Built Around <span className="text-primary">Real Opportunities.</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">Don't just take our word for it. See how our platform is connecting the professional world.</p>
        </motion.div>
      </div>

      <div className="relative z-10">
        <motion.div 
          style={{ x: xMove }}
          className="flex gap-6 px-4 sm:px-6 lg:px-8 w-[250vw] md:w-[150vw]"
        >
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5, backgroundColor: "rgba(31, 41, 55, 1)" }}
              className="bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-700 w-80 md:w-96 shrink-0 flex flex-col transition-colors"
            >
              <Quote size={40} className="text-gray-700 mb-6" />
              <p className="text-gray-300 mb-8 flex-grow leading-relaxed">"{testimonial.text}"</p>
              
              <div className="mt-auto">
                <div className="flex gap-1 mb-2 text-yellow-500">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={14} className="fill-current" />
                  ))}
                </div>
                <div className="flex justify-between items-end border-t border-gray-700 pt-4">
                  <div>
                    <h4 className="font-bold text-white">{testimonial.name}</h4>
                    <p className="text-xs text-gray-400">{testimonial.role}</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-primary bg-primary/10 px-2 py-1 rounded">
                    {testimonial.type}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
