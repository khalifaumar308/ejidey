import { toast } from "react-hot-toast";
import { useLoginMutation } from "../services/mutation";
import { useState, useEffect } from "react";
import { Formik, Form, Field } from "formik";
import { Eye, EyeOff, LogIn, Mail, Lock, Shield,  } from "lucide-react";

const AuthPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  const { mutate: login, isPending } = useLoginMutation();

  // Array of background images - update with your image URLs
  const backgroundImages = [
    "/login1.jpeg", // Education/Learning
    "/login2.jpeg", // Students/Class
    "/login3.jpeg", // Technology
  ];

  // Auto-rotate background images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 5000); // Change image every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // const nextBg = () => {
  //   setCurrentBgIndex((prev) => (prev + 1) % backgroundImages.length);
  // };

  // const prevBg = () => {
  //   setCurrentBgIndex((prev) => (prev - 1 + backgroundImages.length) % backgroundImages.length);
  // };

  return (
    <main className="w-full min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Full-Screen Background Images */}
      <div className="absolute inset-0 -z-10">
        {backgroundImages.map((img, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              idx === currentBgIndex ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: "fit",
              backgroundPosition: "center",
            }}
          >
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/40" />
          </div>
        ))}
      </div>

      {/* Centered Login Card */}
      <section className="w-full max-w-md mx-auto relative z-10">
        <article className="bg-white/35 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden max-h-[90vh]">
          {/* ensure internal scrolling if content grows */}
          <div className="h-full overflow-auto">
          {/* Peach Header Section */}
          <div className="bg-gradient-to-r from-orange-400 via-orange-300 to-orange-200 px-6 py-10 text-center">
            {/* Logo */}
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-white rounded-2xl p-2 shadow-lg flex items-center justify-center">
                <img
                  src='/idealogo.jpg'
                  alt="School Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {/* Title and Subtitle */}
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome Back
            </h1>
            <p className="text-white/90 text-base">
              Sign in to access your dashboard
            </p>
          </div>

          {/* Form Section */}
          <div className="px-6 py-8">
            <Formik
              initialValues={{
                email: "",
                password: "",
              }}
              onSubmit={async (values) => {
                try {
                  login(
                    { email: values.email, password: values.password },
                  );
                } catch (err) {
                  toast.error("An unexpected error occurred");
                  console.error(err);
                }
              }}
            >
              {({ handleSubmit }) => (
                <Form className="w-full space-y-6" onSubmit={handleSubmit}>
                  {/* Email Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Mail size={16} className="text-orange-500 shrink-0" />
                      <span>Email Address</span>
                    </label>
                    <Field
                      name="email"
                      type="email"
                      placeholder="user@example.com"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white focus:bg-white focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none transition-all text-gray-900 placeholder:text-gray-500 hover:border-gray-400 text-base"
                    />
                  </div>

                  {/* Password Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Lock size={16} className="text-orange-500 shrink-0" />
                      <span>Password</span>
                    </label>
                    <div className="relative">
                      <Field
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 bg-white focus:bg-white focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none transition-all text-gray-900 placeholder:text-gray-500 hover:border-gray-400 text-base"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors shrink-0"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 ml-0.5">
                      Must be at least 8 characters
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-semibold transition-all duration-200 text-base hover:shadow-lg hover:shadow-orange-400/30 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 mt-2"
                  >
                    {isPending ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <LogIn size={18} />
                        <span>Sign In</span>
                      </>
                    )}
                  </button>

                  {/* Forgot Password */}
                  <div className="text-center pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      className="text-sm text-gray-600 hover:text-orange-500 transition-colors font-medium"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
          {/* end scrollable container */}
          </div>
          {/* Footer Security Info */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-center gap-2 text-gray-600">
            <Shield size={16} className="text-green-500 shrink-0" />
            <p className="text-sm">
              Secure • Encrypted • Protected
            </p>
          </div>
        </article>
      </section>


      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-pulse {
          animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </main>
  );
};

export default AuthPage;
