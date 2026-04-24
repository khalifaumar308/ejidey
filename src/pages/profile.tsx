import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Formik, Form, Field } from "formik";
import { useFetchUserById } from "../services/queries";
import {
  Camera,
  Mail,
  Phone,
  Shield,
  Lock,
  Save,
  X,
  Edit,
  User,
  FileSignature,
  Eye,
  EyeOff,
  Loader,
} from "lucide-react";
import { useChangePasswordMutation } from "../services/mutation";
import { toast } from "react-hot-toast";
import { useUploadImageMutation } from "../services/mutation";
import useSchoolAccent from "../lib/useSchoolAccent";
import { getAccentVariants, applyAccent } from "../lib/applyAccent";

const ProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const { accentColor } = useSchoolAccent();
  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  const { primary, primaryWarm } = getAccentVariants(accentColor);

  const { data: userquery, isLoading, isError } = useFetchUserById(id!);
  const { mutate: changePassword } = useChangePasswordMutation(id!);
  const { mutate: uploadImage } = useUploadImageMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [disablePasswordField] = useState(true);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUploadingProfilePhoto, setIsUploadingProfilePhoto] = useState(false);
  const [isUploadingSignature, setIsUploadingSignature] = useState(false);
  const user = userquery?.data;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    profilePhoto: "",
    signature: "",
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (userquery?.data) {
      const user = userquery.data;
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePhoto: user.profilePhoto || "",
        signature: user.signature || "",
      });
    }
  }, [userquery?.data]);

  const handleSave = () => {
    // console.log("Saving profile:", formData);
    setIsEditing(false);
    setIsChangingPassword(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsChangingPassword(false);
    // Reset form data to original values
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "Teacher":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Parent":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // ================= IMAGE UPLOAD HANDLERS =================
  const handleProfilePhotoUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingProfilePhoto(true);
    const payload = { file, userId: id!, type: "profilePhoto" };
    // console.log("Uploading profile photo with payload:", payload);

    uploadImage(payload, {
      onSuccess: (data) => {
        setFormData((prev) => ({
          ...prev,
          profilePhoto: data.imageUrl,
        }));
        setIsUploadingProfilePhoto(false);
      },
      onError: () => {
        setIsUploadingProfilePhoto(false);
      },
    });
  };

  const handleSignatureUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingSignature(true);

    uploadImage(
      { file, userId: id!, type: "signature" },
      {
        onSuccess: (data) => {
          setFormData((prev) => ({
            ...prev,
            signature: data.imageUrl,
          }));
          setIsUploadingSignature(false);
        },
        onError: () => {
          setIsUploadingSignature(false);
        },
      }
    );
  };

  if (isLoading) {
    return <div className="p-6">Loading profile...</div>;
  }

  if (isError || !userquery?.data) {
    return <div className="p-6 text-red-600">Failed to load user.</div>;
  }

  return (
    <section className="w-full p-4 md:p-6 bg-(--bg-light) h-[90vh] overflow-y-auto">
      <div className=" mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-(--text-dark)">
            My Profile
          </h1>
          <p className="text-sm text-(--text-gray) mt-1">
            Manage your personal information and account settings
          </p>
        </div>

        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          {/* Gradient Background */}
          <div className="h-32 relative" style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}>
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full -ml-16 -mb-16"></div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16">
              {/* Avatar and Basic Info */}
              <div className="flex flex-col md:flex-row items-center md:items-end gap-4">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-32 h-32 rounded-2xl flex items-center justify-center text-white font-bold text-4xl shadow-xl border-4 border-white" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                    {formData.profilePhoto ? (
                      <img
                        src={formData.profilePhoto}
                        alt={formData.name}
                        className="w-full h-full rounded-2xl object-cover"
                      />
                    ) : (
                      getInitials(formData.name)
                    )}
                  </div>
                  {isEditing && (
                    <>
                      <input
                        id="profileUploadInput"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProfilePhotoUpload}
                      />
                      <button
                        type="button"
                        disabled={isUploadingProfilePhoto}
                        onClick={() => {
                          document
                            .getElementById("profileUploadInput")
                            ?.click();
                        }}
                        className="absolute bottom-2 right-2 bg-white p-2 rounded-lg shadow-lg hover:bg-[var(--bg-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUploadingProfilePhoto ? (
                          <Loader size={16} className="text-[var(--primary)] animate-spin" />
                        ) : (
                          <Camera size={16} className="text-[var(--primary)]" />
                        )}
                      </button>
                    </>
                  )}
                </div>

                {/* Name and Role */}
                <div className="text-center md:text-left mb-4 md:mb-0">
                  <h2 className="text-2xl font-bold text-[var(--text-dark)] mb-2">
                    {formData.name}
                  </h2>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor(
                      formData.role
                    )}`}
                  >
                    <Shield size={14} className="mr-1" />
                    {formData.role}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center md:justify-end">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-gray-200 bg-white hover:bg-[var(--bg-light)] text-[var(--text-dark)] font-semibold transition-all text-sm"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-6 py-3 rounded-xl hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95" style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}
                    >
                      <Save size={18} />
                      Save Changes
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95" style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}
                  >
                    <Edit size={18} />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-6">
                <User size={24} className="text-[var(--primary)]" />
                <h3 className="text-xl font-bold text-[var(--text-dark)]">
                  Personal Information
                </h3>
              </div>

              <div className="space-y-5">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <User size={16} className="text-[var(--text-gray)]" />
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  ) : (
                    <div className="p-4 bg-[var(--bg-light)] rounded-xl">
                      <p className="text-sm font-semibold text-[var(--text-dark)]">
                        {formData.name}
                      </p>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Mail size={16} className="text-[var(--text-gray)]" />
                    Email Address
                  </label>

                  <div className="p-4 bg-[var(--bg-light)] rounded-xl">
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      {formData.email}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Phone size={16} className="text-[var(--text-gray)]" />
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  ) : (
                    <div className="p-4 bg-[var(--bg-light)] rounded-xl">
                      <p className="text-sm font-semibold text-[var(--text-dark)]">
                        {formData.phone}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Security Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Lock size={24} className="text-[var(--primary)]" />
                  <h3 className="text-xl font-bold text-[var(--text-dark)]">
                    Security
                  </h3>
                </div>
                {!isChangingPassword && (
                  <button
                    onClick={() => setIsChangingPassword(true)}
                    className="text-sm text-[var(--primary)] hover:text-[var(--primary-warm)] font-medium hover:underline"
                  >
                    Change Password
                  </button>
                )}
              </div>

              {isChangingPassword ? (
                <Formik
                  initialValues={{
                    oldPassword: user?.password || "",
                    displayPassword: " ••••••••••••",
                    newPassword: "",
                    confirmPassword: "",
                  }}
                  onSubmit={(values) => {
                    if (values.newPassword !== values.confirmPassword) {
                      toast.error(
                        "New password and confirm password do not match."
                      );
                      return;
                    }
                    const payload = {
                      oldPassword: values.oldPassword,
                      newPassword: values.newPassword,
                    };
                    // console.log("Password Change Payload:", payload);
                    changePassword(payload);
                  }}
                >
                  {() => (
                    <Form className="space-y-5">
                      {/* Old Password */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-[var(--text-dark)]">
                          Current Password
                        </label>
                        <div className="relative">
                          <Field
                            type={"password"}
                            name="displayPassword"
                            disabled={disablePasswordField}
                            placeholder="Enter current password"
                            className={`w-full border
                            ${
                              disablePasswordField
                                ? "bg-gray-100 cursor-not-allowed"
                                : "bg-white"
                            }
                            border-gray-200 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all`}
                          />
                        </div>
                      </div>

                      {/* New Password */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-[var(--text-dark)]">
                          New Password
                        </label>
                        <div className="relative">
                          <Field
                            type={showNewPassword ? "text" : "password"}
                            name="newPassword"
                            placeholder="Enter new password"
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-gray)] hover:text-[var(--text-dark)]"
                          >
                            {showNewPassword ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-gray)] ml-1">
                          Must be at least 8 characters with letters and numbers
                        </p>
                      </div>

                      {/* Confirm Password */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-[var(--text-dark)]">
                          Confirm New Password
                        </label>
                        <Field
                          name="confirmPassword"
                          type="password"
                          placeholder="Confirm new password"
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all"
                        />
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => setIsChangingPassword(false)}
                          className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 bg-white hover:bg-[var(--bg-light)] text-[var(--text-dark)] font-semibold transition-all text-sm"
                        >
                          Cancel
                        </button>
                        <button className="flex-1 px-4 py-3 rounded-xl hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95" style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}>
                          Update Password
                        </button>
                      </div>
                    </Form>
                  )}
                </Formik>
              ) : (
                <div className="p-4 bg-[var(--bg-light)] rounded-xl">
                  <p className="text-sm text-[var(--text-gray)]">
                    ••••••••••••
                  </p>
                  <p className="text-xs text-[var(--text-gray)] mt-2">
                    Last changed: Never
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Signature Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <FileSignature size={24} className="text-[var(--primary)]" />
                <h3 className="text-xl font-bold text-[var(--text-dark)]">
                  Signature
                </h3>
              </div>

              <div className="space-y-4">
                {formData.signature ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 bg-[var(--bg-light)]">
                    <img
                      src={formData.signature}
                      alt="Signature"
                      className="w-full h-24 object-contain"
                    />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-[var(--bg-light)]">
                    <FileSignature
                      size={32}
                      className="text-gray-400 mx-auto mb-2"
                    />
                    <p className="text-sm text-[var(--text-gray)]">
                      No signature uploaded
                    </p>
                  </div>
                )}

                {isEditing && (
                  <>
                    <input
                      id="signatureUploadInput"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleSignatureUpload}
                    />
                    <button
                      disabled={isUploadingSignature}
                      onClick={() => {
                        document
                          .getElementById("signatureUploadInput")
                          ?.click();
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-[var(--primary)] text-[var(--primary)] rounded-xl font-medium hover:bg-[var(--primary)] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isUploadingSignature ? (
                        <>
                          <Loader size={18} className="animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Camera size={18} />
                          {formData.signature
                            ? "Change Signature"
                            : "Upload Signature"}
                        </>
                      )}
                    </button>
                  </>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-800">
                    <span className="font-semibold">Note:</span> Your signature
                    will be used on official documents and report cards.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        :root {
          --primary: #FAAA75;
          --primary-light: #FCAA72;
          --primary-soft: #FBAA73;
          --primary-tan: #FCAB74;
          --primary-warm: #F9A971;

          --text-dark: #1A1A1A;
          --text-gray: #6B7280;

          --bg-light: #F5F5F5;
          --white: #FFFFFF;

          --outline-gray: #727376;
          --dark-gray: #505050;
        }
      `}</style>
    </section>
  );
};

export default ProfilePage;
