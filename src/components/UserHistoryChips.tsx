import s from './userHistoryChips.module.css';

interface UserHistoryChipsProps {
  users: string[];
  activeUser?: string;
  onSelect: (user: string) => void;
  onRemove: (user: string) => void;
}

/** 历史跳转过的 Bangumi 用户名快捷胶囊列表 */
export function UserHistoryChips({users, activeUser, onSelect, onRemove}: UserHistoryChipsProps) {
  if (users.length === 0) return null;

  return (
    <div className={s.historyRow} aria-label="最近查看的用户名">
      <span className={s.label}>最近</span>
      <div className={s.chips}>
        {users.map((name) => {
          const isActive = activeUser === name;
          return (
            <div key={name} className={`${s.chip} ${isActive ? s.chipActive : ''}`}>
              <button
                type="button"
                className={s.chipMain}
                onClick={() => onSelect(name)}
              >
                {name}
              </button>
              <button
                type="button"
                className={s.chipRemove}
                onClick={() => onRemove(name)}
                aria-label={`移除 ${name}`}
                title={`移除 ${name}`}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
