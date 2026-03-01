export default function useSchoolAccent() {
  // Reads auth from localStorage (shape: { token, user: { schoolId?, ... , accentColor? } })
  try {
    const raw = localStorage.getItem("auth");
    if (!raw) return { accentColor: "#3B82F6" };
    const parsed = JSON.parse(raw);
    const accentColor = parsed?.user?.accentColor || parsed?.school?.accentColor || "#3B82F6";
    return { accentColor };
  } catch (e) {
    console.error("Error reading accent color from localStorage:", e);
    return { accentColor: "#3B82F6" };
  }
}
