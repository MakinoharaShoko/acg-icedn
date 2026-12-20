import {FormEvent, useEffect, useMemo, useState} from "react";
import useSWR from "swr";
import {api} from "@/api";
import {SubjectCollectionType, SubjectType, UserSubjectCollection} from "@/api/Api";
import {UserHistoryChips} from "@/components/UserHistoryChips";
import {useAppRoute} from "@/lib/router";
import {getUserHistory, removeUserHistory, saveUserHistory} from "@/lib/userHistory";
import s from './following.module.scss';

const DAY_NAMES = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
const DAY_COLORS = [
  '#B54434',
  '#006284',
  '#00AA90',
  '#AF5F3C',
  '#305A56',
  '#005CAF',
  '#6F3381',
];

function getWeekdayIndex(dateStr?: string): number {
  if (!dateStr) return -1;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return -1;
  // JS getDay(): 0=周日, 1=周一 ... 6=周六 -> 映射为 0=周一 ... 6=周日
  return (d.getDay() + 6) % 7;
}

export default function Following() {
  const {search, navigate} = useAppRoute();
  const username = useMemo(() => {
    const params = new URLSearchParams(search);
    return (params.get('userName') ?? '').trim();
  }, [search]);

  const [inputValue, setInputValue] = useState('');
  const [historyUsers, setHistoryUsers] = useState<string[]>([]);

  useEffect(() => {
    setHistoryUsers(getUserHistory());
  }, []);

  useEffect(() => {
    document.title = username ? `${username} 的追番 - ICEDN-ACG` : '我的追番 - ICEDN-ACG';
    if (!username) return;
    setInputValue(username);
    setHistoryUsers(saveUserHistory(username));
  }, [username]);

  const {data, error, isLoading} = useSWR(
    username !== '' ? `my-following-${username}` : null,
    async () => {
      const resp = await api.v0.getUserCollectionsByUsername(username, {
        limit: 100,
        subject_type: SubjectType.Anime,
        type: SubjectCollectionType.Doing,
      });
      return resp.data;
    }
  );

  const switchUser = (target: string) => {
    const trimmed = target.trim();
    if (!trimmed) return;
    setHistoryUsers(saveUserHistory(trimmed));
    navigate(`/following?userName=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    switchUser(inputValue);
  };

  const handleRemoveHistory = (target: string) => {
    setHistoryUsers(removeUserHistory(target));
  };

  const {groupedByDay, undated, totalCount} = useMemo(() => {
    const days: UserSubjectCollection[][] = Array.from({length: 7}, () => []);
    const other: UserSubjectCollection[] = [];
    const items = data?.data ?? [];

    for (const item of items) {
      const idx = getWeekdayIndex(item.subject?.date);
      if (idx >= 0 && idx < 7) {
        days[idx].push(item);
      } else {
        other.push(item);
      }
    }

    return {groupedByDay: days, undated: other, totalCount: items.length};
  }, [data]);

  const todayIndex = (new Date().getDay() + 6) % 7;

  const renderCard = (collection: UserSubjectCollection) => {
    const subject = collection.subject;
    if (!subject) return null;
    const totalEps = subject.eps || 0;
    const watched = collection.ep_status ?? 0;
    const progressPct = totalEps > 0 ? Math.min(100, Math.round((watched / totalEps) * 100)) : 0;
    const primaryTitle = subject.name_cn?.trim() || subject.name;
    const secondaryTitle = subject.name_cn?.trim() && subject.name !== subject.name_cn ? subject.name : '';

    return (
      <a
        key={collection.subject_id}
        href={`https://bgm.tv/subject/${subject.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className={s.card}
      >
        <img
          src={subject.images?.common}
          alt={primaryTitle}
          className={s.poster}
          loading="lazy"
        />

        <div className={s.badge}>
          {totalEps > 0 ? `${watched} / ${totalEps}` : `第 ${watched} 话`}
        </div>

        <div className={s.cardOverlay}>
          <h4 className={s.cardTitle}>{primaryTitle}</h4>
          {secondaryTitle && <p className={s.cardSub}>{secondaryTitle}</p>}
          {totalEps > 0 && (
            <div className={s.progressTrack} aria-hidden="true">
              <div className={s.progressFill} style={{width: `${progressPct}%`}}/>
            </div>
          )}
        </div>
      </a>
    );
  };

  return (
    <main className={s.page}>
        <section className={s.headerCard}>
          <div className={s.headerTop}>
            <div className={s.titleGroup}>
              <h1 className={s.pageTitle}>我的追番</h1>
              {username && (
                <div className={s.userMeta}>
                  <span className={s.userHandle}>@{username}</span>
                  {!isLoading && !error && (
                    <span className={s.countText}>{totalCount} 部在追</span>
                  )}
                </div>
              )}
            </div>

            <form className={s.searchForm} onSubmit={handleSubmit}>
              <input
                type="text"
                className={s.searchInput}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="切换 Bangumi 用户名"
                aria-label="Bangumi 用户名"
              />
              <button type="submit" className={s.searchBtn} disabled={!inputValue.trim()}>
                查看
              </button>
            </form>
          </div>

          <UserHistoryChips
            users={historyUsers}
            activeUser={username}
            onSelect={switchUser}
            onRemove={handleRemoveHistory}
          />
        </section>

        {!username ? (
          <div className={s.stateCard}>输入 Bangumi 用户名，或点击上方历史记录查看在追列表</div>
        ) : isLoading ? (
          <div className={s.stateCard}>正在加载 {username} 的追番记录…</div>
        ) : error ? (
          <div className={s.stateCard}>未能获取「{username}」的追番信息，请确认用户名是否正确</div>
        ) : totalCount === 0 ? (
          <div className={s.stateCard}>「{username}」当前还没有正在追的番剧</div>
        ) : (
          <div className={s.sections}>
            {groupedByDay.map((subjects, day) => {
              if (subjects.length === 0) return null;
              const isTodayGroup = day === todayIndex;
              return (
                <section
                  key={day}
                  className={`${s.daySection} ${isTodayGroup ? s.daySectionToday : ''}`}
                >
                  <header className={s.dayHeader}>
                    <span
                      className={s.dayDot}
                      style={{backgroundColor: DAY_COLORS[day]}}
                      aria-hidden="true"
                    />
                    <h2 className={s.dayTitle}>{DAY_NAMES[day]}</h2>
                    {isTodayGroup && <span className={s.todayPill}>今日</span>}
                    <span className={s.dayCount}>{subjects.length} 部</span>
                  </header>
                  <div className={s.cardGrid}>
                    {subjects.map(renderCard)}
                  </div>
                </section>
              );
            })}

            {undated.length > 0 && (
              <section className={s.daySection}>
                <header className={s.dayHeader}>
                  <span className={s.dayDot} style={{backgroundColor: '#8e8e93'}} aria-hidden="true"/>
                  <h2 className={s.dayTitle}>其他</h2>
                  <span className={s.dayCount}>{undated.length} 部</span>
                </header>
                <div className={s.cardGrid}>
                  {undated.map(renderCard)}
                </div>
              </section>
            )}
          </div>
        )}
    </main>
  );
}
