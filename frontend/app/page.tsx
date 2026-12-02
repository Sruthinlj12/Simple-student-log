"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type Student = {
  student_id: number;
  name: string;
  age: number | null;
  gender: string | null;
  email: string | null;
  course: string | null;
  phone: string | null;
};

type StudentForm = Omit<Student, "student_id">;

async function getErrorMessage(response: Response) {
  try {
    const body: { detail?: string | { msg?: string }[] } = await response.json();
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) {
      return body.detail.map((item) => item.msg).filter(Boolean).join(", ");
    }
  } catch {
    return `Something went wrong (${response.status}). Please try again.`;
  }
  return `Something went wrong (${response.status}). Please try again.`;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Home() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Student | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/students", { cache: "no-store" });
      if (!response.ok) throw new Error(await getErrorMessage(response));
      setStudents((await response.json()) as Student[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load student records.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const visibleStudents = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return students;
    return students.filter((student) =>
      [
        student.name,
        student.email,
        student.course,
        student.phone,
        student.gender,
        String(student.student_id),
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(term)),
    );
  }, [query, students]);

  const courseCount = useMemo(
    () => new Set(students.map((student) => student.course).filter(Boolean)).size,
    [students],
  );

  function openCreate() {
    setEditing(null);
    setNotice("");
    setModalOpen(true);
  }

  function openEdit(student: Student) {
    setEditing(student);
    setNotice("");
    setModalOpen(true);
  }

  async function saveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    const formData = new FormData(event.currentTarget);
    const payload: StudentForm = {
      name: String(formData.get("name") ?? "").trim(),
      age: formData.get("age") ? Number(formData.get("age")) : null,
      gender: String(formData.get("gender") ?? "") || null,
      email: String(formData.get("email") ?? "").trim() || null,
      course: String(formData.get("course") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
    };

    try {
      const response = await fetch(
        editing ? `/api/students/${editing.student_id}` : "/api/students",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!response.ok) throw new Error(await getErrorMessage(response));
      setModalOpen(false);
      setNotice(editing ? "Student details updated." : "Student added.");
      await loadStudents();
    } catch (saveError) {
      setNotice(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this student.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteStudent(student: Student) {
    if (!window.confirm(`Remove ${student.name} from the student records?`)) {
      return;
    }
    setNotice("");
    try {
      const response = await fetch(`/api/students/${student.student_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(await getErrorMessage(response));
      setStudents((current) =>
        current.filter((item) => item.student_id !== student.student_id),
      );
      setNotice(`${student.name} was removed.`);
    } catch (deleteError) {
      setNotice(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not remove this student.",
      );
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Campus Desk home">
          <span className="brand-mark">C</span>
          <span>campus<span className="brand-light">desk</span></span>
        </a>

        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#students">
            <span className="nav-icon">▦</span> Overview
          </a>
          <a className="nav-item" href="#students">
            <span className="nav-icon">♙</span> Students
            <span className="nav-count">{students.length}</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-symbol">?</div>
            <div>
              <strong>Need a hand?</strong>
              <span>Manage your student records with ease.</span>
            </div>
          </div>
          <div className="profile">
            <div className="profile-avatar">CD</div>
            <div className="profile-copy">
              <strong>Campus Admin</strong>
              <span>Administrator</span>
            </div>
            <span className="profile-dots">···</span>
          </div>
        </div>
      </aside>

      <section className="main-content" id="students">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b> Overview</div>
          <div className="topbar-right">
            <span className="status-dot" />
            <span>All changes are up to date</span>
            <div className="top-avatar">CD</div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow">STUDENT DIRECTORY</div>
              <h1>Your students, <span>all in one place.</span></h1>
              <p>Keep track of your student community and their details.</p>
            </div>
            <button className="primary-button" onClick={openCreate}>
              <span className="plus">+</span> Add student
            </button>
          </div>

          <div className="stats-grid">
            <article className="stat-card">
              <div className="stat-top"><span>Total students</span><span className="stat-icon mint">♙</span></div>
              <div className="stat-value">{loading ? "—" : students.length}</div>
              <div className="stat-foot"><span className="stat-dot" /> In your directory</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Courses represented</span><span className="stat-icon lilac">▤</span></div>
              <div className="stat-value">{loading ? "—" : courseCount}</div>
              <div className="stat-foot">Unique courses across students</div>
            </article>
            <article className="stat-card stat-card-highlight">
              <div className="stat-top"><span>Ready for anything</span><span className="stat-icon pale">✦</span></div>
              <div className="highlight-copy">A little more organized,<br />a lot less stressful.</div>
              <div className="stat-foot">Your directory is right here.</div>
            </article>
          </div>

          <section className="directory-card" aria-labelledby="directory-title">
            <div className="directory-header">
              <div>
                <h2 id="directory-title">Student directory</h2>
                <p>A clear view of everyone in your community.</p>
              </div>
              <label className="search-box">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search students..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Search students"
                />
                <kbd>/</kbd>
              </label>
            </div>

            {notice && <div className="notice" role="status">{notice}</div>}
            {error ? (
              <div className="error-state" role="alert">
                <strong>We couldn&apos;t load your students.</strong>
                <span>{error}</span>
                <button className="text-button" onClick={() => void loadStudents()}>Try again</button>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>STUDENT</th>
                      <th>COURSE</th>
                      <th>AGE</th>
                      <th>GENDER</th>
                      <th>CONTACT</th>
                      <th><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      Array.from({ length: 4 }, (_, index) => (
                        <tr className="loading-row" key={index}>
                          <td colSpan={6}><span /></td>
                        </tr>
                      ))
                    ) : visibleStudents.length ? (
                      visibleStudents.map((student, index) => (
                        <tr key={student.student_id}>
                          <td>
                            <div className="student-cell">
                              <div className={`student-avatar avatar-${index % 5}`}>{initials(student.name)}</div>
                              <div className="student-copy">
                                <strong>{student.name}</strong>
                                <span>Student #{student.student_id}</span>
                              </div>
                            </div>
                          </td>
                          <td>{student.course || <span className="muted">Not specified</span>}</td>
                          <td>{student.age ?? <span className="muted">—</span>}</td>
                          <td>{student.gender || <span className="muted">—</span>}</td>
                          <td>
                            <div className="contact-copy">
                              <span>{student.email || student.phone || "No contact details"}</span>
                              {student.email && student.phone && <small>{student.phone}</small>}
                            </div>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button className="row-action" onClick={() => openEdit(student)} aria-label={`Edit ${student.name}`}>Edit</button>
                              <button className="row-action danger" onClick={() => void deleteStudent(student)} aria-label={`Delete ${student.name}`}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <div className="empty-icon">♙</div>
                            <strong>{query ? "No students found" : "Your directory is ready"}</strong>
                            <span>{query ? "Try another name, course, or email." : "Add your first student to get started."}</span>
                            {!query && <button className="text-button" onClick={openCreate}>Add a student <span aria-hidden="true">→</span></button>}
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="table-footer">
              <span>
                Showing <strong>{loading ? "—" : visibleStudents.length}</strong> of{" "}
                <strong>{loading ? "—" : students.length}</strong> students
              </span>
              <span className="footer-note"><span className="status-dot" /> Live directory</span>
            </div>
          </section>
          <footer className="page-footer">Made for the people who make learning happen. <span>✦</span></footer>
        </div>
      </section>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setModalOpen(false);
        }}>
          <section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div>
                <div className="eyebrow">{editing ? "EDIT RECORD" : "NEW RECORD"}</div>
                <h2 id="modal-title">{editing ? "Update student" : "Add a student"}</h2>
                <p>{editing ? "Make changes to this student's details." : "Add someone new to your directory."}</p>
              </div>
              <button className="close-button" onClick={() => setModalOpen(false)} disabled={saving} aria-label="Close dialog">×</button>
            </div>
            {notice && <div className="form-error" role="alert">{notice}</div>}
            <form onSubmit={saveStudent}>
              <label className="form-field full">
                <span>Full name <b>*</b></span>
                <input name="name" required maxLength={100} defaultValue={editing?.name ?? ""} placeholder="e.g. Alex Morgan" autoFocus />
              </label>
              <div className="form-grid">
                <label className="form-field">
                  <span>Email address</span>
                  <input name="email" type="email" maxLength={100} defaultValue={editing?.email ?? ""} placeholder="alex@example.com" />
                </label>
                <label className="form-field">
                  <span>Phone number</span>
                  <input name="phone" type="tel" maxLength={15} defaultValue={editing?.phone ?? ""} placeholder="+1 555 000 0000" />
                </label>
                <label className="form-field">
                  <span>Course</span>
                  <input name="course" maxLength={100} defaultValue={editing?.course ?? ""} placeholder="e.g. Computer Science" />
                </label>
                <label className="form-field">
                  <span>Age</span>
                  <input name="age" type="number" min={0} defaultValue={editing?.age ?? ""} placeholder="Age" />
                </label>
                <label className="form-field full">
                  <span>Gender</span>
                  <select name="gender" defaultValue={editing?.gender ?? ""}>
                    <option value="">Prefer not to say</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? "Saving..." : editing ? "Save changes" : "Add student"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
