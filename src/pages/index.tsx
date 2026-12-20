import {FormEvent, useEffect, useState} from "react";
import useSWR from "swr";
import FlipCard from "@/components/FlipCard";
import Button from "@/components/Button";
import {UserHistoryChips} from "@/components/UserHistoryChips";
import {api} from "@/api";
import {useAppRoute} from "@/lib/router";
import {getUserHistory, removeUserHistory, saveUserHistory} from "@/lib/userHistory";
import s from './index.module.css';

export default function Index() {
  const {navigate} = useAppRoute();
  const [userName, setUserName] = useState('');
  const [historyUsers, setHistoryUsers] = useState<string[]>([]);
  const [flippedId, setFlippedId] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'ICEDN-ACG';
    setHistoryUsers(getUserHistory());
  }, []);

  const {data, isLoading} = useSWR('bgm-cal', async () => {
    const resp = await api.calendar.getCalendar();
    return resp.data;
  });

  function getChineseDayOfWeek(day: number): string {
    const daysInChinese = ['一', '二', '三', '四', '五', '六', '日'];
    if (day >= 1 && day <= 7) {
      return `星期${daysInChinese[day - 1]}`;
    } else {
      return '输入无效';
    }
  }

  function getColorByRating(rating: number): string {
    // 9-10：极好
    if (rating >= 9 && rating <= 10) {
      return '#1B813E';
    }
    // 8-9：好
    else if (rating >= 8 && rating < 9) {
      return '#7BA23F';
    }
    // 7-8：不错
    else if (rating >= 7 && rating < 8) {
      return '#ADA142';
    }
    // 5-7：一般
    else if (rating >= 5 && rating < 7) {
      return '#ED784A';
    }
    // 0-5：垃圾
    else if (rating >= 0 && rating < 5) {
      return '#C73E3A';
    }
    // 无效评分
    else {
      return '#FFFFFF';
    }
  }

  const getWeekdayColor = (weekday: number) => {
    const colors = [
      '#D7C4BB',
      '#7DB9DE',
      '#A5DEE4',
      '#FAD689',
      '#A8D8B9',
      '#005CAF',
      '#8F77B5'
    ];

    return colors[weekday - 1];
  };

  const goFollowing = (targetUser: string) => {
    const trimmed = targetUser.trim();
    if (!trimmed) return;
    setHistoryUsers(saveUserHistory(trimmed));
    navigate(`/following?userName=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goFollowing(userName);
  };

  const handleRemoveHistory = (target: string) => {
    setHistoryUsers(removeUserHistory(target));
  };

  const RECOMMEND_LINE = 7.5;

  const days = data?.map(weekday => {
    const filtered = weekday?.items?.filter(e => (e?.rating?.total ?? 0) > 30) ?? [];
    const animes = filtered.map(anime => {
      const colorUp = (anime?.rating?.score ?? 0) >= RECOMMEND_LINE ? '#24936E' : undefined;
      const colorDn = (anime?.rating?.score ?? 0) >= RECOMMEND_LINE ? 'rgba(36,147,110,0.2)' : undefined;

      const front = (
        <div className={s.anime}>
          <img alt={'img'} className={s.img} src={anime.images?.common}/>
          <div className={s.info1}>
            <div
              className={s.info1c}
              style={{borderBottom: '1px dashed rgba(255,255,255,0.8)'}}
            >
              {getChineseDayOfWeek(anime.air_weekday ?? 0)}
            </div>
            <div className={s.info1c}>{anime.air_date}</div>
            <div
              className={s.info1c}
              style={{backgroundColor: getColorByRating(anime.rating?.score ?? -1)}}
            >
              {anime.rating?.score}
            </div>
          </div>
          <div className={s.info2}>
            <div className={s.info2cu} style={{backgroundColor: colorUp}}>{anime.name}</div>
            <div className={s.info2cd} style={{backgroundColor: colorDn}}>{anime.name_cn}</div>
          </div>
        </div>
      );

      const back = (
        <div
          className={s.anime}
          style={{backgroundColor: colorUp ?? '#FAD689', flexDirection: 'column'}}
        >
          <div className={s.info1cb}>
            {anime.name}
          </div>
          <div className={s.info1cbd}>
            <a href={anime.url} target={'_blank'} rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              <Button onClick={() => {}}>Bangumi</Button>
            </a>
            <a
              href={`https://mikanani.me/Home/Search?searchstr=${anime.name_cn !== '' ? anime.name_cn : anime.name}`}
              target={'_blank'}
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <Button onClick={() => {}}>Mikan</Button>
            </a>
          </div>
        </div>
      );

      const cardId = anime.id ?? null;
      return (
        <FlipCard
          key={anime.id}
          front={front}
          back={back}
          isFlipped={cardId !== null && flippedId === cardId}
          onToggle={() => setFlippedId((prev) => (prev === cardId ? null : cardId))}
        />
      );
    });

    const accent = getWeekdayColor(weekday.weekday?.id ?? 1);
    return (
      <section key={weekday.weekday?.id} className={s.day}>
        <div className={s.dayHeader}>
          <span className={s.dayDot} style={{backgroundColor: accent}} aria-hidden="true"/>
          <h2 className={s.dayText}>{weekday?.weekday?.cn}</h2>
          <span className={s.dayCount}>{filtered.length} 部</span>
        </div>
        <div className={s.animes} style={{borderTopColor: accent}}>
          {animes}
        </div>
      </section>
    );
  });

  return (
    <main className={s.page}>
        <section className={s.userCard} aria-label="查看个人追番">
          <form className={s.userCardFl} onSubmit={handleSubmit}>
            <div className={s.inputWrap}>
              <svg viewBox="0 0 16 16" fill="none" className={s.inputIcon} aria-hidden="true">
                <circle cx="8" cy="5.5" r="2.75" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M3.2 13.2C3.8 10.9 5.7 9.6 8 9.6C10.3 9.6 12.2 10.9 12.8 13.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              <input
                className={s.userInput}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="输入 Bangumi 用户名查看追番"
                aria-label="Bangumi 用户名"
              />
            </div>
            <button type="submit" className={s.submitBtn} disabled={!userName.trim()}>
              查看追番
            </button>
          </form>

          <UserHistoryChips
            users={historyUsers}
            onSelect={goFollowing}
            onRemove={handleRemoveHistory}
          />
        </section>

        {isLoading ? (
          <div className={s.loadingState}>正在获取本季每日放送…</div>
        ) : (
          <div className={s.daysList}>{days}</div>
        )}
    </main>
  );
}
