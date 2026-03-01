import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  BookOpen,
  Users,
  Palette,
  Heart,
  Activity,
  Edit3,
} from "lucide-react";
import {
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
} from "../../services/mutation";
import { useFetchTemplateById, useGetCurrentUser } from "../../services/queries";
import type { ITemplateItem } from "../../types/TypeChecks";
import { defaultImage } from "../../utils/constants";

const EditNurseryTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const { data: templateQuery, isLoading } = useFetchTemplateById(id || "");
  const { mutate: createTemplate } = useCreateTemplateMutation();
  const { mutate: updateTemplate } = useUpdateTemplateMutation(id || "");
  const { data: currentUser, isLoading: isCurrentUserLoading } = useGetCurrentUser();

  // Initial categories structure
  const initialCategories = [
    {
      id: "literacy",
      name: "Literacy, Communication & Language",
      icon: BookOpen,
      color: "from-blue-500 to-blue-600",
      skills: [
        "I listen quietly to stories",
        "My attention span is lengthening",
        "I respond to story by recalling specific details",
        "I speak clearly",
        "I use language to communicate my wants and needs",
        "I can communicate in sentences",
        "I can answer some questions",
        "I am expanding my vocabulary",
        "I talk about pictures",
      ],
    },
    {
      id: "phonics",
      name: "Phonics, Writing and Reading Skills",
      icon: BookOpen,
      color: "from-purple-500 to-purple-600",
      skills: [
        "I can recognise objects and their beginning letter sounds",
        "I can sound and write letter sounds a to z",
        "I can blend, read two and three letter words",
        "I can read simple sentences",
        "I can sing a rhyming songs and poems with actions",
        "I can recognize letter sounds a to z linked to objects",
        "I can name characters in a story",
        "I can recognise and sound diagraphs ay, ng, nk, and oo",
      ],
    },
    {
      id: "numeracy",
      name: "Numeracy",
      icon: Activity,
      color: "from-green-500 to-green-600",
      skills: [
        "I can count, recognise and write numbers 1 to 400",
        "I can recognise these shapes; cone, cube, cylinder and cuboid",
        "I can recognise these shapes (circle, square, triangle, rectangle)",
        "I can identify these colours (red, yellow, blue, purple, green, pink, orange and brown)",
        "I can compare weight (light and heavy)",
        "I can tell the direction of objects",
        "I can add up numbers under tens and units",
        "I can count and write backwards numbers 50 - 0",
        "I can recognise more and less objects",
        "I can tell the time of the clock",
        "I can write numbers in words 1-10",
      ],
    },
    {
      id: "world",
      name: "Understanding of the World",
      icon: Activity,
      color: "from-orange-500 to-orange-600",
      skills: [
        "I can differentiate between long and short journey",
        "I can differentiate vegetables and fruits",
        "I can identify different means of transportation",
        "I can talk about things needed for journey",
        "I can identify types of vehicles; car, train, ship, and plane",
        "I can mention seasons of the year",
        "I can mention some food and their nutrients",
        "I can identify animals that live in water",
        "I can identify animals that live on land",
      ],
    },
    {
      id: "art",
      name: "Expressive Art and Design and Music",
      icon: Palette,
      color: "from-pink-500 to-pink-600",
      skills: [
        "I enjoy listening to music",
        "I can sing and say rhymes",
        "I participate in group songs and rhymes",
        "I respond to rhythmic patterns",
        "I enjoy demonstrating rhymes and songs",
        "I can paste and glue",
        "I can colour/paint",
        "I finish what I start",
      ],
    },
    {
      id: "social",
      name: "Personal, Social and Emotional Development",
      icon: Heart,
      color: "from-red-500 to-red-600",
      skills: [
        "I share my toy",
        "I drink without spilling",
        "I take care of my things",
        "I am happy at work",
        "I am happy at play",
        "I play with others",
        "I help to tidy up",
        "I follow instructions",
        "I don't fight, snatch or throw things",
        "I don't shout or scream",
        "I respect and show concern for people around me",
        "I accept and respond to my teacher's authority",
        "I play and share with other children",
        "I am happy and cheerful at school",
        "I can take turns",
        "I can talk about things that affect our community (traffic)",
        "I can discuss about democracy day, independence, map and Nigeria flag",
      ],
    },
    {
      id: "physical",
      name: "Physical Development",
      icon: Users,
      color: "from-teal-500 to-teal-600",
      skills: [
        "I can construct a 20 cube tower",
        "I can use toilet without help",
        "I drink without spilling",
        "I finish what I start",
        "I hold my spoon firmly. I can feed myself",
        "I can colour within the lines",
        "I can thread large beads and buttons together",
        "I like outdoor play",
        "I dance and play games",
        "I can fix 7 wooden object puzzles",
        "I can lace objects",
      ],
    },
  ];

  const [skillCategories, setSkillCategories] = useState(initialCategories);
  const [templateName, setTemplateName] = useState(
    "Nursery End of Term Report"
  );
  const [termInfo, setTermInfo] = useState({
    term: "Easter Term",
    session: "2024/2025",
  });
  const [comments, setComments] = useState({
    teacherComment: "",
    headTeacherComment: "",
  });
  const [media] = useState({
    schoolLogo: isCurrentUserLoading ? defaultImage : currentUser?.schoolId.logoUrl || defaultImage,
    teacherSignature: defaultImage,
    headTeacherSignature: defaultImage,
  });
  const [customSkills, setCustomSkills] = useState<{ [key: string]: string[] }>(
    {}
  );

  // Load existing template data in edit mode#
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isEditMode && templateQuery?.data) {
      const template = templateQuery.data;
      setTemplateName(template.templateName);
      setTermInfo(template.termInfo);
      setComments(template.comments);
      // console.log("tempoalte", template);

      // Merge fetched categories with icons and colors
      const mergedCategories = template.skillCategories.map(
        (cat: ITemplateItem["skillCategories"][0]) => {
          const initialCat = initialCategories.find((ic) => ic.id === cat.id);
          return {
            ...cat,
            icon: initialCat?.icon || BookOpen,
            color: initialCat?.color || "from-gray-500 to-gray-600",
            skills: cat.defaultSkills,
          };
        }
      );

      setSkillCategories(mergedCategories);

      // Set custom skills
      const customs: { [key: string]: string[] } = {};
      template.skillCategories.forEach(
        (cat: ITemplateItem["skillCategories"][0]) => {
          if (cat.customSkills?.length > 0) {
            customs[cat.id] = cat.customSkills;
          }
        }
      );
      setCustomSkills(customs);
    }
  }, [templateQuery, isEditMode]);

  // Functions to edit default skills
  const addDefaultSkill = (categoryId: string) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, skills: [...cat.skills, ""] } : cat
      )
    );
  };

  const updateDefaultSkill = (
    categoryId: string,
    index: number,
    value: string
  ) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              skills: cat.skills.map((skill, i) =>
                i === index ? value : skill
              ),
            }
          : cat
      )
    );
  };

  const removeDefaultSkill = (categoryId: string, index: number) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, skills: cat.skills.filter((_, i) => i !== index) }
          : cat
      )
    );
  };

  // Custom skills functions
  const addCustomSkill = (categoryId: string) => {
    setCustomSkills((prev) => ({
      ...prev,
      [categoryId]: [...(prev[categoryId] || []), ""],
    }));
  };

  const updateCustomSkill = (
    categoryId: string,
    index: number,
    value: string
  ) => {
    setCustomSkills((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].map((skill, i) =>
        i === index ? value : skill
      ),
    }));
  };

  const removeCustomSkill = (categoryId: string, index: number) => {
    setCustomSkills((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].filter((_, i) => i !== index),
    }));
  };

  const handleSave = () => {
    const payload = {
      templateType: "Nursery",
      templateName,
      termInfo,
      skillCategories: skillCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        defaultSkills: cat.skills.filter((skill) => skill.trim() !== ""), // Remove empty
        customSkills: (customSkills[cat.id] || []).filter(
          (skill) => skill.trim() !== ""
        ),
      })),
      gradingScale: {
        "Honour Roll": "90-100%",
        "Super Effort": "70-89%",
        Improving: "50-69%",
        "Working At It": "40-49%",
      },
      comments,
      media,
    };

    if (isEditMode) {
      updateTemplate(payload, {
        onSuccess: () => navigate("/Template"),
      });
    } else {
      createTemplate(payload, {
        onSuccess: () => navigate("/Template"),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading template...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Templates
        </button>

        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h1 className="text-3xl font-bold text-[var(--text-dark)] mb-2">
            {isEditMode ? "Edit" : "Create"} Nursery Template
          </h1>
          <p className="text-[var(--text-gray)] mb-6">
            {isEditMode
              ? "Update your existing skills-based assessment template"
              : "Build a comprehensive skills-based assessment template for nursery students"}
          </p>

          {/* Template Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Term
              </label>
              <input
                type="text"
                value={termInfo.term}
                onChange={(e) =>
                  setTermInfo((prev) => ({ ...prev, term: e.target.value }))
                }
                placeholder="e.g., Easter Term"
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Session
              </label>
              <input
                type="text"
                value={termInfo.session}
                onChange={(e) =>
                  setTermInfo((prev) => ({ ...prev, session: e.target.value }))
                }
                placeholder="e.g., 2024/2025"
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Note:</span> You can now edit, add,
            or remove any skills. Changes will be saved to the template and used
            for all future report cards.
          </p>
        </div>

        {/* Skill Categories */}
        {skillCategories.map((category) => {
          const Icon = category.icon;
          return (
            <div
              key={category.id}
              className="bg-white p-6 rounded-2xl shadow-sm border mb-6"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center`}
                  >
                    <Icon size={24} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg text-[var(--text-dark)]">
                      {category.name}
                    </h2>
                    <p className="text-sm text-[var(--text-gray)]">
                      {category.skills.length} skills
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => addDefaultSkill(category.id)}
                  className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
                >
                  <Plus size={16} />
                  Add Skill
                </button>
              </div>

              {/* Default Skills - NOW EDITABLE! */}
              <div className="space-y-3 mb-4">
                <p className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                  <Edit3 size={14} />
                  Skills (Editable):
                </p>
                {category.skills.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                  >
                    <input
                      type="text"
                      placeholder="Enter skill..."
                      value={skill}
                      onChange={(e) =>
                        updateDefaultSkill(category.id, index, e.target.value)
                      }
                      className="flex-1 outline-none text-[var(--text-dark)] font-medium"
                    />
                    <button
                      onClick={() => removeDefaultSkill(category.id, index)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Custom Skills Section */}
              {customSkills[category.id] &&
                customSkills[category.id].length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      Custom Skills:
                    </p>
                    {customSkills[category.id].map((skill, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl bg-[var(--bg-light)]"
                      >
                        <input
                          type="text"
                          placeholder="Enter custom skill..."
                          value={skill}
                          onChange={(e) =>
                            updateCustomSkill(
                              category.id,
                              index,
                              e.target.value
                            )
                          }
                          className="flex-1 outline-none text-[var(--text-dark)] bg-transparent"
                        />
                        <button
                          onClick={() => removeCustomSkill(category.id, index)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              <button
                onClick={() => addCustomSkill(category.id)}
                className="mt-3 flex items-center gap-2 text-sm text-[var(--primary)] font-medium hover:underline"
              >
                <Plus size={14} />
                Add Custom Skill
              </button>
            </div>
          );
        })}

        {/* Comments, Media, and Grading sections remain the same */}
        {/* Comments Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Users size={20} className="text-[var(--primary)]" />
            Assessment Comments & Feedback
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Teacher’s Comment
              </label>
              <textarea
                rows={3}
                value={comments.teacherComment}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    teacherComment: e.target.value,
                  }))
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write teacher's comment..."
              ></textarea>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-2">
                Head Teacher’s Comment
              </label>
              <textarea
                rows={3}
                value={comments.headTeacherComment}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    headTeacherComment: e.target.value,
                  }))
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write head teacher's comment..."
              ></textarea>
            </div>
          </div>
        </div>

        {/* Signatures & Logo */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4">
            School Logo & Signatures
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* School Logo */}
            <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all">
              <div className="w-24 h-24 mx-auto mb-3">
                <img
                  src={media.schoolLogo}
                  className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                  alt="School Logo"
                />
              </div>
              <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                School Logo
              </p>
              <p className="text-xs text-[var(--text-gray)] mb-2">
                Appears on the report header
              </p>
              <button
                type="button"
                className="text-sm text-[var(--primary)] font-medium hover:underline"
              >
                Upload Logo
              </button>
            </div>

            {/* Teacher Signature */}
            <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all">
              <div className="w-24 h-24 mx-auto mb-3">
                <img
                  src={media.teacherSignature}
                  className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                  alt="Teacher Signature"
                />
              </div>
              <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                Teacher Signature
              </p>
              <p className="text-xs text-[var(--text-gray)] mb-2">
                Digital signature for report card
              </p>
              <button
                type="button"
                className="text-sm text-[var(--primary)] font-medium hover:underline"
              >
                Upload Signature
              </button>
            </div>

            {/*  Signature */}
            <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all">
              <div className="w-24 h-24 mx-auto mb-3">
                <img
                  src={media.headTeacherSignature}
                  className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                  alt="Head Teacher Signature"
                />
              </div>
              <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                Head Teacher Signature
              </p>
              <p className="text-xs text-[var(--text-gray)] mb-2">
                Digital signature for report card
              </p>
              <button
                type="button"
                className="text-sm text-[var(--primary)] font-medium hover:underline"
              >
                Upload Signature
              </button>
            </div>
          </div>
        </div>

        {/* Grading Scale */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4">
            Grading Scale
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="font-bold text-green-800 mb-1">Honour Roll</p>
              <p className="text-sm text-green-700">90-100% (A)</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="font-bold text-blue-800 mb-1">Super Effort</p>
              <p className="text-sm text-blue-700">70-89% (B)</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="font-bold text-yellow-800 mb-1">Improving</p>
              <p className="text-sm text-yellow-700">50-69% (C)</p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
              <p className="font-bold text-orange-800 mb-1">Working At It</p>
              <p className="text-sm text-orange-700">40-49% (D)</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/templates")}
            className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Save size={20} />
            {isEditMode ? "Update Template" : "Save Template"}
          </button>
        </div>

        <div className="h-10"></div>
      </div>
    </section>
  );
};

export default EditNurseryTemplate;
