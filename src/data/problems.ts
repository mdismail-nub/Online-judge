import type { LanguageOption, Problem } from '../types/domain';

export const PROGRAMMING_LANGUAGES: readonly LanguageOption[] = [
  {
    id: 'cpp17',
    label: 'C++17 (GCC)',
    monacoLang: 'cpp',
    judge0Id: 54,
    extension: 'cpp',
    starterCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your solution here
    return 0;
}
`,
  },
  {
    id: 'python3',
    label: 'Python 3',
    monacoLang: 'python',
    judge0Id: 71,
    extension: 'py',
    starterCode: `import sys

def solve() -> None:
    data = sys.stdin.read().strip().split()
    if not data:
        return
    # Write your solution here

if __name__ == "__main__":
    solve()
`,
  },
  {
    id: 'java17',
    label: 'Java 17',
    monacoLang: 'java',
    judge0Id: 91,
    extension: 'java',
    starterCode: `import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // Write your solution here
    }
}
`,
  },
  {
    id: 'c11',
    label: 'C (C11)',
    monacoLang: 'c',
    judge0Id: 50,
    extension: 'c',
    starterCode: `#include <stdio.h>

int main(void) {
    /* Write your solution here */
    return 0;
}
`,
  },
] as const;

export const ARCHIVE_PROBLEMS: readonly Problem[] = [
  {
    code: 'CC-101',
    slug: 'two-sum-indices',
    title: 'Pair Sum Indices',
    difficulty: 'Easy',
    topics: ['Arrays', 'Sorting'],
    statement:
      'Given an array of n integers and a target integer S, determine whether there exist two distinct indices i and j (1 <= i < j <= n) such that a[i] + a[j] = S. If multiple valid pairs exist, print any valid pair.',
    inputDescription:
      'The first line contains two integers n and S. The second line contains n space-separated integers a[1], a[2], ..., a[n].',
    outputDescription:
      'Print two space-separated 1-based indices i and j. If no such pair exists, print -1.',
    constraints: ['2 <= n <= 2 * 10^5', '-10^9 <= a[i], S <= 10^9'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [
      {
        id: 's1',
        input: '4 9\n2 7 11 15',
        output: '1 2',
        explanation: 'a[1] + a[2] = 2 + 7 = 9.',
      },
      {
        id: 's2',
        input: '3 10\n1 4 3',
        output: '-1',
      },
    ],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-102',
    slug: 'balanced-bracket-audit',
    title: 'Balanced Bracket Audit',
    difficulty: 'Easy',
    topics: ['Strings', 'Implementation'],
    statement:
      'You are given a string consisting solely of parentheses (), square brackets [], and curly braces {}. Determine whether the entire sequence is properly nested and balanced.',
    inputDescription: 'A single line containing the bracket string s.',
    outputDescription: 'Print YES if the string is balanced, otherwise print NO.',
    constraints: ['1 <= |s| <= 10^5', 's contains only (), [], {} characters'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [
      { id: 's1', input: '{[()]}', output: 'YES' },
      { id: 's2', input: '([)]', output: 'NO' },
    ],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-103',
    slug: 'modular-power-remainder',
    title: 'Modular Power Remainder',
    difficulty: 'Easy',
    topics: ['Mathematics', 'Number Theory'],
    statement:
      'For each query containing three integers a, b, and m, compute (a^b) mod m efficiently using binary exponentiation.',
    inputDescription:
      'The first line contains an integer q, the number of queries. Each of the next q lines contains three integers a, b, and m.',
    outputDescription: 'For each query, output a single integer representing (a^b) mod m.',
    constraints: ['1 <= q <= 10^4', '0 <= a, b <= 10^18', '1 <= m <= 10^9 + 7'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [
      { id: 's1', input: '2\n2 10 1000\n3 5 7', output: '24\n5' },
    ],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-104',
    slug: 'prefix-subarray-equilibrium',
    title: 'Subarray Equilibrium Point',
    difficulty: 'Easy',
    topics: ['Arrays', 'Implementation'],
    statement:
      'Given an array of integers, find the smallest 1-based index k where the sum of elements strictly before k equals the sum of elements strictly after k.',
    inputDescription:
      'The first line contains n. The second line contains n integers.',
    outputDescription: 'Print the smallest valid 1-based index k, or -1 if none exists.',
    constraints: ['1 <= n <= 2 * 10^5', '-10^6 <= a[i] <= 10^6'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '6\n1 7 3 6 5 6', output: '4' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-201',
    slug: 'minimum-conference-rooms',
    title: 'Minimum Lecture Halls',
    difficulty: 'Medium',
    topics: ['Sorting', 'Greedy'],
    statement:
      'A university schedules n programming workshops with start and end times [l_i, r_i). Calculate the minimum number of lecture halls required so no two overlapping workshops share a hall.',
    inputDescription:
      'The first line contains n. The next n lines each contain two integers l_i and r_i.',
    outputDescription: 'Print a single integer: the minimum number of halls needed.',
    constraints: ['1 <= n <= 2 * 10^5', '0 <= l_i < r_i <= 10^9'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [
      {
        id: 's1',
        input: '3\n0 30\n5 10\n15 20',
        output: '2',
      },
    ],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-202',
    slug: 'allocate-reading-chapters',
    title: 'Minimize Maximum Daily Load',
    difficulty: 'Medium',
    topics: ['Binary Search', 'Greedy', 'Arrays'],
    statement:
      'You must partition n contiguous problem sets with given difficulty weights into at most k days. Minimize the maximum total weight assigned to any single day.',
    inputDescription:
      'The first line contains n and k. The second line contains n positive integers.',
    outputDescription: 'Print the minimum possible maximum daily weight.',
    constraints: ['1 <= k <= n <= 2 * 10^5', '1 <= w[i] <= 10^9'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '5 2\n7 2 5 10 8', output: '18' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-203',
    slug: 'shortest-weighted-corridor',
    title: 'Shortest Weighted Corridor',
    difficulty: 'Medium',
    topics: ['Graphs'],
    statement:
      'Given a directed weighted graph with n vertices and m edges, compute the minimum distance from vertex 1 to every vertex v from 1 to n.',
    inputDescription:
      'The first line contains n and m. Each of the next m lines contains u, v, and w.',
    outputDescription:
      'Print n space-separated integers representing distances, or -1 if unreachable.',
    constraints: ['1 <= n <= 10^5', '0 <= m <= 2 * 10^5', '1 <= w <= 10^9'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '3 3\n1 2 4\n1 3 10\n2 3 2', output: '0 4 6' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-204',
    slug: 'longest-increasing-subsequence-len',
    title: 'Strictly Increasing Chain',
    difficulty: 'Medium',
    topics: ['Dynamic Programming', 'Binary Search'],
    statement:
      'Determine the length of the longest strictly increasing subsequence in an array of n integers.',
    inputDescription: 'The first line contains n. The second line contains n integers.',
    outputDescription: 'Print a single integer: the maximum subsequence length.',
    constraints: ['1 <= n <= 2 * 10^5', '-10^9 <= a[i] <= 10^9'],
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '6\n10 9 2 5 3 7', output: '3' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-205',
    slug: 'tree-diameter-endpoints',
    title: 'Network Tree Diameter',
    difficulty: 'Medium',
    topics: ['Trees', 'Graphs'],
    statement:
      'Given an unweighted tree with n nodes, compute the maximum distance (in number of edges) between any pair of nodes.',
    inputDescription:
      'The first line contains n. Each of the next n - 1 lines contains two integers u and v.',
    outputDescription: 'Print the diameter of the tree.',
    constraints: ['1 <= n <= 2 * 10^5', '1 <= u, v <= n'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '5\n1 2\n1 3\n3 4\n3 5', output: '3' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-206',
    slug: 'distinct-prime-factors-query',
    title: 'Distinct Prime Factor Count',
    difficulty: 'Medium',
    topics: ['Number Theory', 'Mathematics'],
    statement:
      'Given q integers up to 10^6, output the number of distinct prime factors for each integer.',
    inputDescription: 'First line contains q. Next q lines contain one integer x each.',
    outputDescription: 'Print q lines with the distinct prime factor count.',
    constraints: ['1 <= q <= 10^5', '2 <= x <= 10^6'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '3\n12\n30\n17', output: '2\n3\n1' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-301',
    slug: 'kth-ancestor-queries',
    title: 'K-th Tree Ancestor Queries',
    difficulty: 'Hard',
    topics: ['Trees', 'Dynamic Programming'],
    statement:
      'You are given a rooted tree with n vertices rooted at vertex 1. Answer q queries asking for the k-th ancestor of vertex v using binary lifting.',
    inputDescription:
      'First line: n and q. Next n - 1 lines: tree edges. Next q lines: v and k.',
    outputDescription:
      'For each query output the k-th ancestor, or -1 if it does not exist.',
    constraints: ['1 <= n, q <= 2 * 10^5', '1 <= k <= n'],
    timeLimitMs: 2000,
    memoryLimitMb: 512,
    samples: [{ id: 's1', input: '5 2\n1 2\n2 3\n3 4\n3 5\n4 2\n5 4', output: '2\n-1' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-302',
    slug: 'wildcard-pattern-dp',
    title: 'Compressed Pattern Matching',
    difficulty: 'Hard',
    topics: ['Strings', 'Dynamic Programming'],
    statement:
      'Given a text string s and a pattern string p containing ? (matches any single character) and * (matches any sequence of characters), determine if p matches the entire string s.',
    inputDescription: 'Line 1 contains s. Line 2 contains p.',
    outputDescription: 'Print MATCH if the pattern matches s completely, else MISMATCH.',
    constraints: ['1 <= |s|, |p| <= 2000'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [
      { id: 's1', input: 'competitive\nc*t?ve', output: 'MATCH' },
      { id: 's2', input: 'coders\nc*a', output: 'MISMATCH' },
    ],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-303',
    slug: 'bipartite-edge-orientation',
    title: 'Graph Cycle Elimination',
    difficulty: 'Hard',
    topics: ['Graphs', 'Greedy'],
    statement:
      'Given a directed graph, determine the minimum number of edges that must be reversed so that vertex 1 can reach vertex n, or report -1 if impossible even after reversals.',
    inputDescription:
      'First line: n and m. Next m lines: directed edge u -> v.',
    outputDescription: 'Minimum edge reversals required, or -1.',
    constraints: ['2 <= n <= 10^5', '0 <= m <= 2 * 10^5'],
    timeLimitMs: 1500,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '4 3\n1 2\n3 2\n3 4', output: '1' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
  {
    code: 'CC-304',
    slug: 'gcd-convolution-pairs',
    title: 'Coprime Pair Counting',
    difficulty: 'Hard',
    topics: ['Number Theory', 'Mathematics', 'Arrays'],
    statement:
      'Given an array of n positive integers, count the number of unordered pairs (i, j) with i < j such that gcd(a[i], a[j]) = 1.',
    inputDescription: 'First line contains n. Second line contains n integers.',
    outputDescription: 'Print the count of coprime pairs.',
    constraints: ['1 <= n <= 10^5', '1 <= a[i] <= 10^6'],
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    samples: [{ id: 's1', input: '4\n2 3 4 9', output: '4' }],
    acceptanceRate: null,
    solvedStatus: null,
  },
];
