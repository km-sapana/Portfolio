// Queries and results copied from github.com/km-sapana/ipl-data-analysis
const QUESTIONS = [
 {
  "ask": "Are teams scoring more?",
  "answer": "Yes. The average first innings rose from 163 in 2008 to 196 in 2026, and most of that came from 2023 onwards.",
  "file": "scoring_by_season",
  "kind": "line",
  "unit": " runs",
  "rows": [
   [
    2008,
    163.3
   ],
   [
    2009,
    150.3
   ],
   [
    2010,
    164.8
   ],
   [
    2011,
    155.6
   ],
   [
    2012,
    158.4
   ],
   [
    2013,
    156.6
   ],
   [
    2014,
    163.7
   ],
   [
    2015,
    167.8
   ],
   [
    2016,
    164.3
   ],
   [
    2017,
    166.4
   ],
   [
    2018,
    172.1
   ],
   [
    2019,
    168.5
   ],
   [
    2020,
    169.5
   ],
   [
    2021,
    159.3
   ],
   [
    2022,
    171.1
   ],
   [
    2023,
    183.0
   ],
   [
    2024,
    190.1
   ],
   [
    2025,
    192.3
   ],
   [
    2026,
    195.8
   ]
  ],
  "sql": "-- Average and highest first-innings total per season.\n-- Matches shortened by rain, and matches with no result, are left out.\nWITH first_innings AS (\n    SELECT match_id, SUM(runs_off_bat + extras) AS total\n    FROM deliveries\n    WHERE innings = 1\n    GROUP BY match_id\n)\nSELECT m.season,\n       COUNT(*)              AS matches,\n       ROUND(AVG(f.total), 1) AS avg_first_innings,\n       MAX(f.total)          AS highest\nFROM first_innings f\nJOIN matches m ON m.match_id = f.match_id\nWHERE m.reduced = 0 AND m.result <> 'no result'\nGROUP BY m.season\nORDER BY m.season;"
 },
 {
  "ask": "Does winning the toss help?",
  "answer": "Barely. Toss winners won 51.4% of matches. Choosing to field worked better than choosing to bat.",
  "file": "toss_by_decision",
  "kind": "bars",
  "unit": "%",
  "mark": 50,
  "rows": [
   [
    "Chose to bat",
    45.4
   ],
   [
    "Chose to field",
    54.4
   ],
   [
    "All toss winners",
    51.4
   ]
  ],
  "sql": "-- How often the team that won the toss went on to win the match.\nSELECT toss_decision                                       AS decision,\n       COUNT(*)                                            AS matches,\n       ROUND(100.0 * SUM(winner = toss_winner) / COUNT(*), 1) AS toss_winner_won_pct\nFROM matches\nWHERE result <> 'no result'\nGROUP BY toss_decision\nUNION ALL\nSELECT 'either',\n       COUNT(*),\n       ROUND(100.0 * SUM(winner = toss_winner) / COUNT(*), 1)\nFROM matches\nWHERE result <> 'no result';"
 },
 {
  "ask": "Where is chasing easiest?",
  "answer": "Jaipur, where the team batting second won 66% of the time. Only four of these 16 grounds are under 50%.",
  "file": "venue_chasing",
  "kind": "bars",
  "unit": "%",
  "mark": 50,
  "rows": [
   [
    "Sawai Mansingh, Jaipur",
    65.7
   ],
   [
    "Sharjah Stadium",
    64.3
   ],
   [
    "Ekana, Lucknow",
    61.5
   ],
   [
    "Sheikh Zayed, Abu Dhabi",
    60.0
   ],
   [
    "PCA Stadium, Mohali",
    57.6
   ],
   [
    "Eden Gardens",
    56.1
   ],
   [
    "Chinnaswamy, Bengaluru",
    54.8
   ],
   [
    "Wankhede Stadium",
    54.6
   ],
   [
    "DY Patil Academy",
    54.1
   ],
   [
    "Rajiv Gandhi Stadium",
    53.5
   ],
   [
    "Arun Jaitley Stadium",
    53.1
   ],
   [
    "Dubai Stadium",
    51.2
   ],
   [
    "Narendra Modi, Ahmedabad",
    49.0
   ],
   [
    "Brabourne Stadium",
    48.1
   ],
   [
    "Chepauk, Chennai",
    46.9
   ],
   [
    "MCA Stadium, Pune",
    45.1
   ]
  ],
  "sql": "-- Grounds with at least 25 complete matches: average first-innings total,\n-- and how often the team batting second won.\nWITH first_innings AS (\n    SELECT match_id, SUM(runs_off_bat + extras) AS total\n    FROM deliveries\n    WHERE innings = 1\n    GROUP BY match_id\n)\nSELECT m.venue,\n       COUNT(*)                                                       AS matches,\n       ROUND(AVG(f.total), 1)                                         AS avg_first_innings,\n       ROUND(100.0 * SUM(m.winner <> m.batting_first) / COUNT(*), 1)  AS chasing_won_pct\nFROM matches m\nJOIN first_innings f ON f.match_id = m.match_id\nWHERE m.result = 'normal' AND m.reduced = 0\nGROUP BY m.venue\nHAVING COUNT(*) >= 25\nORDER BY chasing_won_pct DESC;"
 },
 {
  "ask": "Which team wins most often?",
  "answer": "Gujarat Titans, with 61% of their matches. Chennai and Mumbai have the most titles, with five each.",
  "file": "team_records",
  "kind": "bars",
  "unit": "%",
  "mark": 50,
  "rows": [
   [
    "Gujarat Titans",
    61.0
   ],
   [
    "Chennai Super Kings",
    55.8
   ],
   [
    "Mumbai Indians",
    54.0
   ],
   [
    "Kolkata Knight Riders",
    51.4
   ],
   [
    "Royal Challengers Bengaluru",
    51.2
   ],
   [
    "Rajasthan Royals",
    50.2
   ],
   [
    "Sunrisers Hyderabad",
    49.0
   ],
   [
    "Lucknow Super Giants",
    47.9
   ],
   [
    "Punjab Kings",
    46.9
   ],
   [
    "Delhi Capitals",
    46.6
   ],
   [
    "Deccan Chargers",
    38.7
   ]
  ],
  "sql": "-- Each team's all-time record (teams with at least 50 matches).\n-- Matches with no result don't count towards the win percentage.\nWITH appearances AS (\n    SELECT team1 AS team, winner, result, is_final FROM matches\n    UNION ALL\n    SELECT team2, winner, result, is_final FROM matches\n)\nSELECT team,\n       COUNT(*)                                                      AS played,\n       SUM(winner = team)                                            AS won,\n       SUM(result = 'no result')                                     AS no_result,\n       ROUND(100.0 * SUM(winner = team) / SUM(result <> 'no result'), 1) AS win_pct,\n       SUM(is_final = 1 AND winner = team)                           AS titles\nFROM appearances\nGROUP BY team\nHAVING COUNT(*) >= 50\nORDER BY win_pct DESC;"
 }
];
