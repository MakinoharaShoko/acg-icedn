import useSWR from "swr";
import {api} from "@/api";
import {useState} from "react";
import s from './following.module.scss'
import {SubjectCollectionType, SubjectType, UserSubjectCollection} from "@/api/Api";
import {useRouter} from "next/router";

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
    const resp = await api.v0.getUserCollectionsByUsername(username, {limit: 100, subject_type: SubjectType.Anime});
    return resp.data;
  })

  const error = followingResp.error;
  // 检查数据是否正在加载
  if (!followingResp && !error) return <div>Loading...</div>;
  if (error) return <div>Error loading data</div>;

  // 过滤并分组数据
  const groupedByDay: Array<Array<UserSubjectCollection>> = new Array(7).fill(null).map(() => []);

  (followingResp?.data?.data ?? []).filter(e => e.type === SubjectCollectionType.Doing).forEach(e => {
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


  return (
    <div>
      <div>
        <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)}
               placeholder="Enter username"/>
        <button onClick={handleSubmit}>Confirm</button>
      </div>
      <div>
        Following
        {groupedByDay.map((subjects, day) => subjects.length > 0 && (
          <div className={s.day} key={day}>
            <h3>{getDayName(day)}</h3>
            {subjects.map((subject) => (
              <div key={subject.subject_id}>
                <h4>{subject!.subject!.name}</h4>
                <p>{`Progress: ${subject.ep_status}/${subject!.subject!.eps}`}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}