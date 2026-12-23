import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, Users, MapPin, Calendar, FileText, BarChart3,
  CheckCircle2, Phone, Mail, MessageSquare, ArrowRight,
  Shield, Zap, Globe, CreditCard
} from 'lucide-react';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);

  const features = [
    { icon: Users, title: 'Employee Management', desc: 'Complete CRUD operations for workforce' },
    { icon: MapPin, title: 'Live GPS Tracking', desc: 'Real-time employee location monitoring' },
    { icon: Calendar, title: 'Attendance System', desc: 'Automated check-in/out with location' },
    { icon: FileText, title: 'Leave Management', desc: 'Digital leave requests & approvals' },
    { icon: BarChart3, title: 'Analytics & Reports', desc: 'Export in Excel, PDF, Word formats' },
    { icon: Globe, title: 'Web + Mobile', desc: 'PWA installable on Android devices' }
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '4,999',
      period: 'month',
      features: ['Up to 50 employees', 'Basic attendance', 'Email support', '1 Admin account'],
      popular: false
    },
    {
      name: 'Professional',
      price: '9,999',
      period: 'month',
      features: ['Up to 200 employees', 'GPS tracking', 'Live location map', 'Priority support', '3 Admin accounts', 'Advanced reports'],
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      features: ['Unlimited employees', 'Custom integrations', 'Dedicated support', 'White-label option', 'Unlimited admins', 'Custom features'],
      popular: false
    }
  ];

  const handlePurchase = (plan) => {
    // Razorpay integration will be added here
    alert(`Purchase ${plan} plan - Contact: 9870108184 (Sonal Sharma)`);
  };

  const handleChatSend = () => {
    if (!chatMessage.trim()) return;
    
    setChatMessages([...chatMessages, { type: 'user', text: chatMessage }]);
    
    // Auto-response
    setTimeout(() => {
      setChatMessages(prev => [...prev, { 
        type: 'bot', 
        text: 'Thank you for your message! Our team will respond shortly. For immediate assistance, call Sonal Sharma at 9870108184.' 
      }]);
    }, 1000);
    
    setChatMessage('');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-8 h-8 text-[#002fa7]" />
            <span className="text-2xl font-medium tracking-tight">kdkenviro</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-600 hover:text-gray-900">Features</a>
            <a href="#demo" className="text-sm text-gray-600 hover:text-gray-900">Demo</a>
            <a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900">Pricing</a>
            <a href="#contact" className="text-sm text-gray-600 hover:text-gray-900">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              data-testid="citizen-complaint-nav"
              onClick={() => navigate('/citizen/complaint')}
              className="hidden sm:inline text-sm px-4 py-2 border border-amber-400 text-amber-700 rounded-sm hover:bg-amber-50 transition-colors"
            >
              File Complaint
            </button>
            <button
              data-testid="citizen-pay-bill-nav"
              onClick={() => navigate('/citizen/bills')}
              className="hidden sm:inline text-sm px-4 py-2 border border-emerald-500 text-emerald-700 rounded-sm hover:bg-emerald-50 transition-colors"
            >
              Pay My Bill
            </button>
            <button
              onClick={() => navigate('/login')}
              className="text-sm px-6 py-2 border border-gray-300 rounded-sm hover:bg-gray-50 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => document.getElementById('pricing').scrollIntoView({ behavior: 'smooth' })}
              className="text-sm px-6 py-2 bg-[#002fa7] text-white rounded-sm hover:bg-[#001a5e] transition-colors flex items-center gap-2"
            >
              Buy Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section data-testid="hero-section" className="relative py-24 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mb-4">ENTERPRISE HRMS SOLUTION</p>
              <h1 className="text-5xl md:text-6xl tracking-tighter font-medium leading-none mb-6">
                Command your workforce with <span className="text-[#002fa7]">absolute precision</span>
              </h1>
              <p className="text-lg leading-relaxed text-gray-700 mb-8">
                Complete attendance tracking, GPS monitoring, and HR management system designed for Indian businesses.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => document.getElementById('demo').scrollIntoView({ behavior: 'smooth' })}
                  className="px-8 py-4 bg-[#002fa7] text-white rounded-sm hover:bg-[#001a5e] transition-all flex items-center gap-2 group"
                >
                  Book Demo
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-8 py-4 border-2 border-gray-300 rounded-sm hover:border-gray-400 transition-colors"
                >
                  Try Now
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1761321911122-3bb40356baad?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwzfHxtaW5pbWFsaXN0JTIwYXJjaGl0ZWN0dXJlJTIwZ2VvbWV0cmljJTIwbGluZXN8ZW58MHx8fHwxNzc1NjgxNTMxfDA&ixlib=rb-4.1.0&q=85"
                alt="Modern architecture"
                className="w-full h-auto rounded-sm"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trusted Companies */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-500 mb-8">Trusted by Indian businesses</p>
          <div className="flex justify-center items-center gap-16 flex-wrap opacity-50">
            <span className="text-2xl font-semibold tracking-tight">Manufacturing</span>
            <span className="text-2xl font-semibold tracking-tight">Retail</span>
            <span className="text-2xl font-semibold tracking-tight">Healthcare</span>
            <span className="text-2xl font-semibold tracking-tight">Logistics</span>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mb-4">COMPLETE SOLUTION</p>
            <h2 className="text-4xl md:text-5xl tracking-tight font-medium leading-tight mb-4">
              Everything you need to manage your team
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-8 border border-gray-200 rounded-sm hover:-translate-y-1 hover:shadow-lg transition-all group"
                >
                  <Icon className="w-10 h-10 text-[#002fa7] mb-4" />
                  <h3 className="text-xl font-medium mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Demo Preview */}
      <section id="demo" data-testid="demo-preview" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mb-4">LIVE DEMO</p>
              <h2 className="text-4xl tracking-tight font-medium mb-6">
                See it in action
              </h2>
              <p className="text-lg text-gray-700 mb-8">
                Real-time employee tracking, attendance management, and comprehensive reporting - all in one powerful dashboard.
              </p>
              <ul className="space-y-4">
                {['GPS location tracking', 'Attendance reports in Excel/PDF', 'Leave request approvals', 'Employee analytics'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#002fa7]" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-gray-200 rounded-sm p-8 bg-white">
              <img
                src="https://images.unsplash.com/photo-1758518729685-f88df7890776?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwzfHxtb2Rlcm4lMjBvZmZpY2UlMjBjb3Jwb3JhdGUlMjBtZWV0aW5nfGVufDB8fHx8MTc3NTY4MTUxOHww&ixlib=rb-4.1.0&q=85"
                alt="Dashboard preview"
                className="w-full h-auto rounded-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mb-4">PRICING</p>
            <h2 className="text-4xl md:text-5xl tracking-tight font-medium mb-4">
              Choose your plan
            </h2>
            <p className="text-gray-600">Flexible pricing for businesses of all sizes</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`border rounded-sm p-8 ${plan.popular ? 'border-[#002fa7] bg-[#002fa7]/5' : 'border-gray-200'}`}
              >
                {plan.popular && (
                  <span className="inline-block px-3 py-1 bg-[#002fa7] text-white text-xs font-semibold rounded-sm mb-4">
                    MOST POPULAR
                  </span>
                )}
                <h3 className="text-2xl font-medium mb-2">{plan.name}</h3>
                <div className="mb-6">
                  {plan.price === 'Custom' ? (
                    <span className="text-4xl font-medium">Custom</span>
                  ) : (
                    <>
                      <span className="text-4xl font-medium">₹{plan.price}</span>
                      <span className="text-gray-600">/{plan.period}</span>
                    </>
                  )}
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#002fa7] mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handlePurchase(plan.name)}
                  className={`w-full py-3 rounded-sm transition-colors flex items-center justify-center gap-2 ${
                    plan.popular
                      ? 'bg-[#002fa7] text-white hover:bg-[#001a5e]'
                      : 'border-2 border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  {plan.price === 'Custom' ? 'Contact Us' : 'Purchase Now'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" data-testid="contact-section" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mb-4">GET IN TOUCH</p>
              <h2 className="text-4xl tracking-tight font-medium mb-6">Contact us</h2>
              <form className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002fa7]"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002fa7]"
                />
                <textarea
                  rows={4}
                  placeholder="Your Message"
                  className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-[#002fa7]"
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-[#002fa7] text-white rounded-sm hover:bg-[#001a5e] transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div>
              <div className="border border-gray-200 rounded-sm p-8 bg-white">
                <div className="flex items-start gap-4 mb-8">
                  <img
                    src="https://images.unsplash.com/photo-1689600944138-da3b150d9cb8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2ODh8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHByb2Zlc3Npb25hbCUyMGhlYWRzaG90JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzc1NjgxNTMxfDA&ixlib=rb-4.1.0&q=85"
                    alt="Sonal Sharma"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="text-xl font-medium mb-1">Sonal Sharma</h3>
                    <p className="text-gray-600 mb-3">HRMS Consultant</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#002fa7]" />
                    <a href="tel:9870108184" className="text-lg hover:text-[#002fa7]">
                      +91 9870108184
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#002fa7]" />
                    <a href="mailto:contact@kdkenviro.com" className="hover:text-[#002fa7]">
                      contact@kdkenviro.com
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-[#002fa7]" />
                    <button
                      onClick={() => setShowChat(true)}
                      className="hover:text-[#002fa7]"
                    >
                      Live Chat Available
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-32 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-16">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-6 h-6 text-[#002fa7]" />
                <span className="text-xl font-medium">kdkenviro</span>
              </div>
              <p className="text-gray-600">
                Enterprise HRMS solution for modern Indian businesses.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-4">Product</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#features" className="hover:text-gray-900">Features</a></li>
                <li><a href="#pricing" className="hover:text-gray-900">Pricing</a></li>
                <li><a href="#demo" className="hover:text-gray-900">Demo</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-4">Company</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#contact" className="hover:text-gray-900">Contact</a></li>
                <li><a href="#" className="hover:text-gray-900">About</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-gray-900">Privacy</a></li>
                <li><a href="#" className="hover:text-gray-900">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="text-center text-gray-500 text-sm">
            © 2025 kdkenviro. All rights reserved.
          </div>
          <div className="text-center text-9xl font-black text-gray-100 mt-16">
            kdkenviro
          </div>
        </div>
      </footer>

      {/* Live Chat Widget */}
      {showChat && (
        <div className="fixed bottom-24 right-4 w-80 bg-white border border-gray-200 rounded-sm shadow-2xl z-50">
          <div className="bg-[#002fa7] text-white p-4 flex items-center justify-between rounded-t-sm">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <span className="font-medium">Live Chat</span>
            </div>
            <button onClick={() => setShowChat(false)} className="hover:bg-white/20 p-1 rounded">
              ×
            </button>
          </div>
          <div className="h-64 overflow-y-auto p-4 space-y-3">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-500 text-sm mt-8">
                <p>Hi! How can we help you?</p>
                <p className="mt-2">Call: 9870108184</p>
              </div>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-4 py-2 rounded-sm max-w-[80%] ${
                  msg.type === 'user' ? 'bg-[#002fa7] text-white' : 'bg-gray-100 text-gray-900'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleChatSend()}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-[#002fa7]"
              />
              <button
                onClick={handleChatSend}
                className="px-4 py-2 bg-[#002fa7] text-white rounded-sm hover:bg-[#001a5e]"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chat Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-4 right-4 w-14 h-14 bg-[#002fa7] text-white rounded-full shadow-2xl hover:bg-[#001a5e] transition-all z-50 flex items-center justify-center"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};