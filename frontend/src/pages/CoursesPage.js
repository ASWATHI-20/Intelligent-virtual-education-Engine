import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './Courses.css';

const difficultyColor = { beginner: 'badge-success', intermediate: 'badge-warning', advanced: 'badge-danger' };
const categoryEmojis = { Programming:'💻', 'Web Development':'🌐', 'Data Science':'📊', 'AI/ML':'🤖', Design:'🎨', DevOps:'⚙️', Security:'🔒', default:'📚' };

const CourseCard = ({ course, onEnroll, enrolledIds }) => {
  const isEnrolled = enrolledIds.includes(course.id);
  const emoji = categoryEmojis[course.category] || categoryEmojis.default;

  return (
    <div className="course-card">
      <div className="course-card-top">
        <div className="course-emoji">{emoji}</div>
        <span className={`badge ${difficultyColor[course.difficulty]}`}>{course.difficulty}</span>
      </div>
      <h3 className="course-card-title">{course.title}</h3>
      <p className="course-card-desc">{course.description.slice(0, 100)}...</p>
      <div className="course-card-meta">
        <span>⏱ {course.duration_hours}h</span>
        <span>📖 {course.total_lessons} lessons</span>
        <span>👥 {course.enrolled_count} enrolled</span>
      </div>
      <div className="course-card-footer">
        <span className="course-category-tag">{course.category}</span>
        {isEnrolled ? (
          <span className="btn btn-success btn-sm" style={{cursor:'default'}}>✅ Enrolled</span>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => onEnroll(course.id)}>
            Enroll Free
          </button>
        )}
      </div>
    </div>
  );
};

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', difficulty: '', search: '' });
  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
    fetchEnrolled();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(data.courses);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchEnrolled = async () => {
    try {
      const { data } = await api.get('/courses/my-courses');
      setEnrolledIds(data.courses.map(c => c.id));
    } catch (_) {}
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/enroll/${courseId}`);
      setEnrolledIds(prev => [...prev, courseId]);
      showToast('🎉 Enrolled successfully! +50 XP earned.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Enrollment failed.', true);
    }
  };

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(''), 3000);
  };

  const filtered = courses.filter(c => {
    const search = filters.search.toLowerCase();
    if (filters.category && c.category !== filters.category) return false;
    if (filters.difficulty && c.difficulty !== filters.difficulty) return false;
    if (search && !c.title.toLowerCase().includes(search) && !c.description.toLowerCase().includes(search)) return false;
    return true;
  });

  const categories = [...new Set(courses.map(c => c.category))];

  return (
    <div className="courses-page page-enter">
      {toast && (
        <div className={`toast ${toast.isError ? 'toast-error' : 'toast-success'}`}>
          {toast.msg}
        </div>
      )}

      {/* Filters */}
      <div className="courses-filters">
        <input
          className="search-input"
          placeholder="🔍  Search courses..."
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
        />
        <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filters.difficulty} onChange={e => setFilters(f => ({ ...f, difficulty: e.target.value }))}>
          <option value="">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <p className="courses-count">{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</p>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <div className="courses-grid">
          {filtered.map(course => (
            <CourseCard key={course.id} course={course} onEnroll={handleEnroll} enrolledIds={enrolledIds} />
          ))}
          {filtered.length === 0 && (
            <div className="empty-state" style={{gridColumn:'1/-1'}}>
              <p style={{fontSize:'40px'}}>🔍</p>
              <p>No courses match your filters.</p>
              <button className="btn btn-outline btn-sm" onClick={() => setFilters({ category:'', difficulty:'', search:'' })}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CoursesPage;