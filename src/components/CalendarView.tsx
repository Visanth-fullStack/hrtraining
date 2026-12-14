import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Users,
  Video,
} from 'lucide-react';
import { AudienceType, Teammate, TrainingMeeting } from '../types';
import {
  formatReadableDate,
  formatTime12h,
  getAudienceLabel,
  getStatusLabel,
  getTodayStr,
} from '../utils/dateUtils';

interface CalendarViewProps {
  meetings: TrainingMeeting[];
  teammates: Teammate[];
  onOpenMeeting: (meetingId: string, tab?: 'overview' | 'settings' | 'responses') => void;
  onOpenCreateModal: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  meetings,
  teammates,
  onOpenMeeting,
  onOpenCreateModal,
}) => {
  const todayStr = getTodayStr();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [audienceFilter, setAudienceFilter] = useState<'all' | AudienceType>('all');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const teammateMap = useMemo(() => new Map(teammates.map((t) => [t.id, t])), [teammates]);

  const filteredMeetings = useMemo(() => {
    if (audienceFilter === 'all') return meetings;
    return meetings.filter((m) => m.audienceType === audienceFilter);
  }, [meetings, audienceFilter]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = firstDay.getDay();
    const startDate = new Date(viewYear, viewMonth, 1 - startOffset);

    const days: { dateStr: string; dayNum: number; inMonth: boolean }[] = [];
    for (let i = 0; i < 35; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      days.push({
        dateStr: `${y}-${m}-${day}`,
        dayNum: d.getDate(),
        inMonth: d.getMonth() === viewMonth,
      });
    }
    return days;
  }, [viewYear, viewMonth]);

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, TrainingMeeting[]>();
    filteredMeetings.forEach((m) => {
      const list = map.get(m.date) || [];
      list.push(m);
      map.set(m.date, list);
    });
    map.forEach((list) => list.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [filteredMeetings]);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedDayMeetings = meetingsByDate.get(selectedDate) || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Calendar Header Controls */}
      <div className="calendar-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handlePrevMonth}>
            <ChevronLeft size={16} />
          </button>
          <h2 style={{ fontSize: 18, minWidth: 165, textAlign: 'center' }}>{monthTitle}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleNextMonth}>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              const d = new Date();
              setViewYear(d.getFullYear());
              setViewMonth(d.getMonth());
              setSelectedDate(todayStr);
            }}
          >
            Today
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {(['all', 'whole_team', 'small_group', 'one_on_one'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              className={`btn btn-sm ${audienceFilter === filter ? 'btn-soft' : 'btn-secondary'}`}
              onClick={() => setAudienceFilter(filter)}
            >
              {filter === 'all'
                ? 'All Sessions'
                : filter === 'whole_team'
                ? 'Whole Team'
                : filter === 'small_group'
                ? 'Small Group (2–3)'
                : '1-on-1'}
            </button>
          ))}
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenCreateModal}>
            <Plus size={15} />
            Schedule Training
          </button>
        </div>
      </div>

      {/* Month Grid */}
      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((wd) => (
          <div key={wd} className="calendar-weekday">
            {wd}
          </div>
        ))}

        {calendarDays.map((day) => {
          const dayMeetings = meetingsByDate.get(day.dateStr) || [];
          const isToday = day.dateStr === todayStr;
          const isSelected = day.dateStr === selectedDate;
          return (
            <div
              key={day.dateStr}
              className={`calendar-cell ${day.inMonth ? '' : 'outside'} ${isToday ? 'today' : ''}`}
              style={
                isSelected
                  ? { outline: '2px solid var(--primary)', outlineOffset: -2 }
                  : undefined
              }
              onClick={() => setSelectedDate(day.dateStr)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="calendar-day-num">{day.dayNum}</span>
                {dayMeetings.length > 0 && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                    {dayMeetings.length}
                  </span>
                )}
              </div>

              {dayMeetings.slice(0, 3).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`calendar-event-pill ${m.audienceType}`}
                  title={`${formatTime12h(m.startTime)} — ${m.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMeeting(m.id, 'overview');
                  }}
                >
                  {formatTime12h(m.startTime)} {m.title}
                </button>
              ))}
              {dayMeetings.length > 3 && (
                <span style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600 }}>
                  +{dayMeetings.length - 3} more
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Day Agenda */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarIcon size={17} color="var(--primary)" />
            <h3>Sessions on {formatReadableDate(selectedDate)}</h3>
          </div>
          <button type="button" className="btn btn-soft btn-sm" onClick={onOpenCreateModal}>
            <Plus size={14} /> Add Meeting
          </button>
        </div>
        <div className="card-body">
          {selectedDayMeetings.length === 0 ? (
            <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              No meetings scheduled on this date. Select another highlighted date or schedule a new training.
            </p>
          ) : (
            <div className="meeting-list">
              {selectedDayMeetings.map((m) => {
                const names = m.attendeeIds
                  .map((id) => teammateMap.get(id)?.name)
                  .filter(Boolean)
                  .join(', ');
                return (
                  <div key={m.id} className="meeting-item">
                    <div className="meeting-item-top">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="meeting-time-pill">
                            <Clock size={13} />
                            {formatTime12h(m.startTime)} ({m.durationMinutes} min)
                          </span>
                          <span className="badge badge-indigo">
                            {getAudienceLabel(m.audienceType, m.attendeeIds.length)}
                          </span>
                          <span className={`badge ${m.status === 'completed' ? 'badge-green' : 'badge-gray'}`}>
                            {getStatusLabel(m.status)}
                          </span>
                        </div>
                        <div className="meeting-title">{m.title}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onOpenMeeting(m.id, 'overview')}
                      >
                        Open Meeting
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12.5, color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Users size={14} />
                        {m.audienceType === 'whole_team' ? 'All 10 Teammates' : names}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <Video size={14} color="var(--primary)" />
                        {m.meetingLink}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
