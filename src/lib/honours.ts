/**
 * Honours board data — transcribed from the club's official honours boards:
 *   https://www.newmaldenlittleleague.co.uk/page/honours_board_seniors.html
 *   https://www.newmaldenlittleleague.co.uk/page/honours_board_juniors.html
 *
 * Seniors: every season from the league's first (1978/79) to date.
 * Juniors: the junior section begins in 1987/88 and runs to date.
 * Empty strings mean the competition was not awarded that season.
 */

export type HonoursRow = {
  /** Season label as printed on the honours board, e.g. "1978/79". */
  season: string;
  league: string;
  cup: string;
  plate: string;
  /** Winner of the section's Sportsmanship Trophy (empty when not awarded). */
  sportsmanship: string;
  leagueRu: string;
  cupRu: string;
  plateRu: string;
};

export type HonoursSection = {
  key: "seniors" | "juniors";
  title: string;
  blurb: string;
  /** Name of the section's Sportsmanship Trophy. */
  trophy: string;
  rows: HonoursRow[];
  /** All-time medal table: [team, league titles, cup wins, plate wins]. */
  totals: { team: string; league: number; cup: number; plate: number }[];
};

const SENIORS: HonoursSection = {
  key: "seniors",
  title: "Senior League",
  blurb:
    "Every Senior League season since the very first in 1978/79 — league and cup winners, plate winners from 2024/25, runners-up, and the Stephen Scott Sportsmanship Trophy.",
  trophy: "Stephen Scott Sportsmanship Trophy",
  rows: [
    { season: "2025/26", league: "Tigers", cup: "Lions", plate: "Raiders", sportsmanship: "Kieren & Hayden Rose", leagueRu: "Lions", cupRu: "Monarchs", plateRu: "Jaguars" },
    { season: "2024/25", league: "Raiders", cup: "Raiders", plate: "Golds", sportsmanship: "Daniel Adams", leagueRu: "Tigers", cupRu: "Tigers", plateRu: "Redskins" },
    { season: "2023/24", league: "Lions", cup: "Redskins", plate: "", sportsmanship: "Alex Schlachter", leagueRu: "Tigers", cupRu: "Lions", plateRu: "" },
    { season: "2022/23", league: "Raiders", cup: "Redskins", plate: "", sportsmanship: "Henry Shepherd", leagueRu: "Monarchs", cupRu: "Monarchs", plateRu: "" },
    { season: "2021/22", league: "Lions", cup: "Tigers", plate: "", sportsmanship: "Liam O'Connell", leagueRu: "Golds", cupRu: "Lions", plateRu: "" },
    { season: "2020/21", league: "Lions", cup: "Lions", plate: "", sportsmanship: "Adriana d'Souza", leagueRu: "Raiders", cupRu: "Raiders", plateRu: "" },
    { season: "2019/20", league: "Redskins", cup: "Redskins", plate: "", sportsmanship: "Thomas Kelleher", leagueRu: "Tigers", cupRu: "Monarchs", plateRu: "" },
    { season: "2018/19", league: "Lions", cup: "Monarchs", plate: "", sportsmanship: "Ellis Parish", leagueRu: "Monarchs", cupRu: "Lions", plateRu: "" },
    { season: "2017/18", league: "Lions", cup: "Lions", plate: "", sportsmanship: "Lauren Kelleher", leagueRu: "Redskins", cupRu: "Tigers", plateRu: "" },
    { season: "2016/17", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "James Smith", leagueRu: "Lions", cupRu: "Tigers", plateRu: "" },
    { season: "2015/16", league: "Lions", cup: "Lions", plate: "", sportsmanship: "Raff Lambert", leagueRu: "Golds", cupRu: "Tigers", plateRu: "" },
    { season: "2014/15", league: "Golds", cup: "Golds", plate: "", sportsmanship: "Ryan Crampton", leagueRu: "Redskins", cupRu: "Redskins", plateRu: "" },
    { season: "2013/14", league: "Redskins", cup: "Golds", plate: "", sportsmanship: "Talia Grzybkowski", leagueRu: "Golds", cupRu: "Monarchs", plateRu: "" },
    { season: "2012/13", league: "Golds", cup: "Golds", plate: "", sportsmanship: "Daniel Johnson", leagueRu: "Tigers", cupRu: "Tigers", plateRu: "" },
    { season: "2011/12", league: "Raiders", cup: "Raiders", plate: "", sportsmanship: "Kieron Coleman", leagueRu: "Redskins", cupRu: "Monarchs", plateRu: "" },
    { season: "2010/11", league: "Golds", cup: "Golds", plate: "", sportsmanship: "George Wheeler", leagueRu: "Raiders", cupRu: "Raiders", plateRu: "" },
    { season: "2009/10", league: "Raiders", cup: "Monarchs", plate: "", sportsmanship: "Jack Taylor", leagueRu: "Lions", cupRu: "Raiders", plateRu: "" },
    { season: "2008/09", league: "Raiders", cup: "Lions", plate: "", sportsmanship: "James Atkinson", leagueRu: "Golds", cupRu: "Raiders", plateRu: "" },
    { season: "2007/08", league: "Raiders", cup: "Golds", plate: "", sportsmanship: "", leagueRu: "Tigers", cupRu: "Tigers", plateRu: "" },
    { season: "2006/07", league: "Tigers", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2005/06", league: "Raiders", cup: "Raiders", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2004/05", league: "Redskins", cup: "Lions", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2003/04", league: "Redskins", cup: "Redskins", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2002/03", league: "Redskins", cup: "Redskins", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2001/02", league: "Monarchs", cup: "Lions", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2000/01", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1999/00", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1998/99", league: "Redskins", cup: "Golds", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1997/98", league: "Lions", cup: "Lions", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1996/97", league: "Tigers", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1995/96", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1994/95", league: "Golds", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1993/94", league: "Tigers", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1992/93", league: "Monarchs", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1991/92", league: "Monarchs", cup: "Redskins", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1990/91", league: "Redskins", cup: "Redskins", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1989/90", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1988/89", league: "Raiders", cup: "Raiders", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1987/88", league: "Redskins", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1986/87", league: "Tigers", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1985/86", league: "Monarchs", cup: "Monarchs", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1984/85", league: "Tigers", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1983/84", league: "Monarchs", cup: "Tigers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1982/83", league: "Monarchs", cup: "Golds", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1981/82", league: "Monarchs", cup: "Lions", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1980/81", league: "Tigers", cup: "Redskins", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1979/80", league: "Redskins", cup: "Golds", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1978/79", league: "Redskins", cup: "Golds", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
  ],
  totals: [
    { team: "Monarchs", league: 12, cup: 11, plate: 0 },
    { team: "Redskins", league: 10, cup: 8, plate: 0 },
    { team: "Raiders", league: 8, cup: 4, plate: 1 },
    { team: "Lions", league: 7, cup: 9, plate: 0 },
    { team: "Tigers", league: 7, cup: 7, plate: 0 },
    { team: "Golds", league: 4, cup: 9, plate: 1 },
    { team: "Jaguars", league: 0, cup: 0, plate: 0 },
  ],
};

const JUNIORS: HonoursSection = {
  key: "juniors",
  title: "Junior Section",
  blurb:
    "The junior honours board from the section's first season in 1987/88 — league and cup winners, plate winners from 2021/22, runners-up, and the Nigel Davis Sportsmanship Trophy.",
  trophy: "Nigel Davis Sportsmanship Trophy",
  rows: [
    { season: "2025/26", league: "Rangers", cup: "Rangers", plate: "Rovers", sportsmanship: "Jonathan Adams", leagueRu: "Eagles", cupRu: "Eagles", plateRu: "Mosquitos" },
    { season: "2024/25", league: "Mosquitos", cup: "Mosquitos", plate: "Beasties", sportsmanship: "Kavish Varma", leagueRu: "Eagles", cupRu: "Dynamos", plateRu: "Rangers" },
    { season: "2023/24", league: "Rangers", cup: "Dodgers", plate: "Beasties", sportsmanship: "Lexi Plumb", leagueRu: "Dodgers", cupRu: "Mosquitos", plateRu: "Eagles" },
    { season: "2022/23", league: "Rovers", cup: "Dodgers", plate: "Panthers", sportsmanship: "Seb James", leagueRu: "Dodgers", cupRu: "Dynamos", plateRu: "Beasties" },
    { season: "2021/22", league: "Eagles", cup: "Rangers", plate: "Dynamos", sportsmanship: "Amelia Wheatcroft", leagueRu: "Dodgers", cupRu: "Eagles", plateRu: "Rovers" },
    { season: "2020/21", league: "Eagles", cup: "Eagles", plate: "", sportsmanship: "Sienna Knight", leagueRu: "Mosquitos", cupRu: "Dynamos", plateRu: "" },
    { season: "2019/20", league: "Eagles", cup: "Mosquitos", plate: "", sportsmanship: "Tyler Lucas", leagueRu: "Mosquitos", cupRu: "Eagles", plateRu: "" },
    { season: "2018/19", league: "Beasties", cup: "Beasties", plate: "", sportsmanship: "Theo Galev", leagueRu: "Mosquitos", cupRu: "Eagles", plateRu: "" },
    { season: "2017/18", league: "Rangers", cup: "Mosquitos", plate: "", sportsmanship: "Jack Tuckey", leagueRu: "Mosquitos", cupRu: "Rangers", plateRu: "" },
    { season: "2016/17", league: "Eagles", cup: "Dynamos", plate: "", sportsmanship: "Oliver Kennedy", leagueRu: "Dodgers", cupRu: "Beasties", plateRu: "" },
    { season: "2015/16", league: "Eagles", cup: "Mosquitos", plate: "", sportsmanship: "Amy Missenbird", leagueRu: "Beasties", cupRu: "Eagles", plateRu: "" },
    { season: "2014/15", league: "Eagles", cup: "Beasties", plate: "", sportsmanship: "Sam Bird", leagueRu: "Beasties", cupRu: "Eagles", plateRu: "" },
    { season: "2013/14", league: "Eagles", cup: "Beasties", plate: "", sportsmanship: "The Dynamos Team", leagueRu: "Beasties", cupRu: "Eagles", plateRu: "" },
    { season: "2012/13", league: "Dodgers", cup: "Beasties", plate: "", sportsmanship: "Ben Gibling", leagueRu: "Rangers", cupRu: "Dodgers", plateRu: "" },
    { season: "2011/12", league: "Dodgers", cup: "Dodgers", plate: "", sportsmanship: "The Eagles Team", leagueRu: "Beasties", cupRu: "Mosquitos", plateRu: "" },
    { season: "2010/11", league: "Mosquitos", cup: "Beasties", plate: "", sportsmanship: "The Dodgers Team", leagueRu: "Beasties", cupRu: "Eagles", plateRu: "" },
    { season: "2009/10", league: "Eagles", cup: "Eagles", plate: "", sportsmanship: "Sam Seabury", leagueRu: "Mosquitos", cupRu: "Mosquitos", plateRu: "" },
    { season: "2008/09", league: "Mosquitos", cup: "Beasties", plate: "", sportsmanship: "Will Evans-Wright", leagueRu: "Eagles", cupRu: "Eagles", plateRu: "" },
    { season: "2007/08", league: "Mosquitos", cup: "Mosquitos", plate: "", sportsmanship: "", leagueRu: "Eagles", cupRu: "Dodgers", plateRu: "" },
    { season: "2006/07", league: "Mosquitos", cup: "Mosquitos", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2005/06", league: "Beasties", cup: "Dynamos", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2004/05", league: "Beasties", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2003/04", league: "Beasties", cup: "Dodgers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2002/03", league: "Eagles", cup: "Eagles", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2001/02", league: "Eagles", cup: "Eagles", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "2000/01", league: "Dodgers", cup: "Dodgers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1999/00", league: "Beasties", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1998/99", league: "Eagles", cup: "Rangers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1997/98", league: "Beasties", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1996/97", league: "Mosquitos", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1995/96", league: "Mosquitos", cup: "Dodgers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1994/95", league: "Eagles", cup: "Eagles", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1993/94", league: "Beasties", cup: "Rangers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1992/93", league: "Dodgers", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1991/92", league: "Dynamos", cup: "Dynamos", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1990/91", league: "Beasties", cup: "Beasties", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1989/90", league: "Rangers", cup: "Mosquitos", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1988/89", league: "Rangers", cup: "Rangers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
    { season: "1987/88", league: "Gunners", cup: "Rangers", plate: "", sportsmanship: "", leagueRu: "", cupRu: "", plateRu: "" },
  ],
  totals: [
    { team: "Eagles", league: 12, cup: 5, plate: 0 },
    { team: "Beasties", league: 8, cup: 12, plate: 2 },
    { team: "Mosquitos", league: 7, cup: 7, plate: 0 },
    { team: "Rangers", league: 5, cup: 6, plate: 0 },
    { team: "Dodgers", league: 4, cup: 6, plate: 0 },
    { team: "Dynamos", league: 1, cup: 3, plate: 1 },
    { team: "Rovers", league: 1, cup: 0, plate: 1 },
    { team: "Panthers", league: 0, cup: 0, plate: 1 },
  ],
};

export const HONOURS: HonoursSection[] = [SENIORS, JUNIORS];

export type DecadeBlock = { decade: string; rows: HonoursRow[] };

/** Group a section's rows (newest first) into decade blocks: "1970s", "1980s"… */
export function byDecade(rows: HonoursRow[]): DecadeBlock[] {
  const blocks: DecadeBlock[] = [];
  for (const row of rows) {
    const year = Number(row.season.slice(0, 4));
    const decade = `${Math.floor(year / 10) * 10}s`;
    const last = blocks[blocks.length - 1];
    if (last && last.decade === decade) last.rows.push(row);
    else blocks.push({ decade, rows: [row] });
  }
  return blocks;
}
