import { toast } from "react-hot-toast";
import { useLoginMutation } from "../services/mutation";
import { useState } from "react";
import { Formik, Form, Field } from "formik";
import { Eye, EyeOff, LogIn, Mail, Lock, Shield } from "lucide-react";

const AuthPage = () => {
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: login, isPending } = useLoginMutation();

  return (
    <main className="w-full min-h-screen flex items-center justify-center p-3 sm:p-4 md:p-6 bg-linear-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Premium animated background elements */}
      <div className="absolute top-0 right-0 w-72 sm:w-96 h-72 sm:h-96 bg-blue-500/20 rounded-full blur-3xl -mr-32 sm:-mr-48 -mt-32 sm:-mt-48 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-72 sm:w-96 h-72 sm:h-96 bg-indigo-500/20 rounded-full blur-3xl -ml-32 sm:-ml-48 -mb-32 sm:-mb-48 animate-pulse" />
      <div className="absolute top-1/2 left-1/4 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      {/* Auth Card Container */}
      <section className="relative z-10 w-full max-w-sm">
        <article className="bg-linear-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-white/20 hover:border-white/40 transition-all duration-300">
          
          {/* Header Section with Logo */}
          <div className="relative overflow-hidden bg-linear-to-br from-blue-600/80 to-indigo-600/80 px-4 sm:px-6 py-8 sm:py-10">
            {/* Animated gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent opacity-50" />
            
            {/* Floating decorative elements */}
            <div className="absolute top-2 right-4 w-20 h-20 bg-white/5 rounded-full blur-2xl" />
            <div className="absolute bottom-2 left-4 w-16 h-16 bg-white/5 rounded-full blur-2xl" />

            {/* Logo Container */}
            <div className="flex justify-center mb-4 sm:mb-6 relative z-10">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-400/30 blur-lg rounded-full" />
                <div className="relative w-20 sm:w-24 h-20 sm:h-24 bg-white rounded-2xl sm:rounded-3xl p-2 sm:p-3 shadow-2xl border border-blue-200/50 flex items-center justify-center">
                  <img
                    src='/hmslogo.jpeg'
                    alt="School Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Title and Subtitle */}
            <div className="text-center relative z-10">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3 tracking-tight">
                Welcome
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm md:text-base leading-relaxed">
                Access your school portal
              </p>
            </div>
          </div>

          {/* Form Section */}
          <div className="px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
            <Formik
              initialValues={{
                email: "",
                password: "",
              }}
              onSubmit={async (values) => {
                try {
                  login(
                    { email: values.email, password: values.password },
                    // {
                    //   onSuccess: (data) => {
                    //     // console.log(data, "login data");
                    //     toast.success("Login successful!");
                        
                    //   },
                    //   onError: (error) => {
                    //     console.error("Login Error:", error);
                    //     toast.error(`Login failed: ${error.message}`);
                    //   },
                    // }
                  );
                } catch (err) {
                  toast.error("An unexpected error occurred");
                  console.error(err);
                }
              }}
            >
              {({ handleSubmit }) => (
                <Form className="w-full space-y-4 sm:space-y-5" onSubmit={handleSubmit}>
                  {/* Email Input */}
                  <div className="space-y-2 sm:space-y-2.5">
                    <label className="text-xs sm:text-sm font-semibold text-gray-200 flex items-center gap-2">
                      <Mail size={16} className="text-blue-400 shrink-0" />
                      <span>Email Address</span>
                    </label>
                    <Field
                      name="email"
                      type="email"
                      placeholder="your.email@school.com"
                      className="w-full border border-white/20 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 bg-white/10 focus:bg-white/15 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition-all text-white placeholder:text-gray-400 hover:border-white/40 hover:bg-white/15 text-sm sm:text-base"
                    />
                  </div>

                  {/* Password Input */}
                  <div className="space-y-2 sm:space-y-2.5">
                    <label className="text-xs sm:text-sm font-semibold text-gray-200 flex items-center gap-2">
                      <Lock size={16} className="text-blue-400 shrink-0" />
                      <span>Password</span>
                    </label>
                    <div className="relative">
                      <Field
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        className="w-full border border-white/20 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 pr-10 sm:pr-12 bg-white/10 focus:bg-white/15 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none transition-all text-white placeholder:text-gray-400 hover:border-white/40 hover:bg-white/15 text-sm sm:text-base"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors shrink-0"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 ml-0.5">
                      Minimum 8 characters required
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold transition-all duration-200 text-sm sm:text-base hover:shadow-lg hover:shadow-blue-500/50 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center justify-center gap-2 mt-1 sm:mt-2"
                  >
                    {isPending ? (
                      <>
                        <div className="w-4 sm:w-5 h-4 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
                  <div className="text-center pt-3 sm:pt-4 border-t border-white/10">
                    <button
                      type="button"
                      className="text-xs sm:text-sm text-gray-400 hover:text-blue-300 transition-colors font-medium"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          {/* Footer Info */}
          <div className="px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-t border-white/10 bg-white/5">
            <div className="flex items-center justify-center gap-2 text-gray-300">
              <Shield size={14} className="text-green-400 shrink-0" />
              <p className="text-xs sm:text-sm">
                Enterprise-grade encryption
              </p>
            </div>
          </div>
        </article>

        {/* Security Info Below Card */}
        <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-400">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-green-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span>SSL Secured</span>
          </div>
          <div className="hidden sm:block w-1 h-1 rounded-full bg-gray-600" />
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4 text-green-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM9 3a6 6 0 11-12 0 6 6 0 0112 0zM9 15a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
            <span>Privacy Protected</span>
          </div>
        </div>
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
      `}</style>
    </main>
  );
};

export default AuthPage;
