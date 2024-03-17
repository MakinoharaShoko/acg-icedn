import useSWR from "swr";
import {api} from "@/api";
import {useState} from "react";
import s from './following.module.scss'
import {SubjectCollectionType, SubjectType, UserSubjectCollection} from "@/api/Api";
import {useRouter} from "next/router";
import Link from "next/link";

export default function Following() {
  const [inputValue, setInputValue] = useState('');
  const router = useRouter(); // Initialize the useRouter hook

  // 处理提交事件，触发数据请求
  const handleSubmit = () => {
    // Update the URL to include the username in the query parameters
    // You might want to do some validation or sanitization of inputValue before using it
    router.push({
      pathname: router.pathname,
      query: {...router.query, userName: inputValue},
    });
  };

  const username = (router.query['userName']?.toString()) ?? ''
  const followingResp = useSWR(username !== '' ? `my-following-${username}` : null, async () => {
    const resp = await api.v0.getUserCollectionsByUsername(username, {
      limit: 100,
      subject_type: SubjectType.Anime,
      type: SubjectCollectionType.Doing
    });
    return resp.data;
  })

  const error = followingResp.error;
  // 检查数据是否正在加载
  if (!followingResp && !error) return <div>Loading...</div>;
  if (error) return <div>Error loading data</div>;

  // 过滤并分组数据
  const groupedByDay: Array<Array<UserSubjectCollection>> = new Array(7).fill(null).map(() => []);

  (followingResp?.data?.data ?? []).forEach(e => {
    const day = new Date(e.subject!.date!).getDay(); // Convert air_date to day of the week
    groupedByDay[day].push(e); // Push into the correct day's array
  });

  const getDayName = (day: number) => {
    const days = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
    // 确保day在0到6之间
    if (day < 0 || day > 6) {
      return '输入的数字应在0到6之间';
    }
    return days[day];
  }

  const getWeekdayColor = (weekday: number) => {
    const colors = [
      '#B54434',
      '#006284',
      '#00AA90',
      '#AF5F3C',
      '#305A56',
      '#005CAF',
      '#6F3381'
    ]

    return colors[weekday];
  }

  function isToday(weekday: number) {
    return (weekday + 1) % 7 === new Date().getDay();
  }

  return (
    <div>
      {/*<div>*/}
      {/*  <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)}*/}
      {/*         placeholder="Enter username"/>*/}
      {/*  <button onClick={handleSubmit}>Confirm</button>*/}
      {/*</div>*/}
      <div>
        <div className={s.fl}>
          Following
        </div>
        <div className={s.all}>
          {groupedByDay.map((subjects, day) => subjects.length > 0 && (
            <div className={s.day} key={day}>
              <div className={s.wkd}>
                <h3 style={{color: getWeekdayColor(day)}}>{getDayName(day)}</h3>
                {isToday(day) && <div className={s.today}>Today</div>}
              </div>
              <div className={s.dayFlex}>
                {subjects.map((subject) => (
                  <Link key={subject.subject?.id ?? 'id'} href={`https://bgm.tv/subject/${subject.subject?.id}`}>
                    <div className={s.item} key={subject.subject_id}
                         style={{backgroundImage: `url("${subject.subject?.images.common}")`}}>
                      <div className={s.in}>
                        <p className={s.process}>{`${subject.ep_status} / ${subject!.subject!.eps}`}</p>
                        <h4 className={s.heading}>{subject!.subject!.name}</h4>
                        <div>{subject!.subject!.name_cn}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}