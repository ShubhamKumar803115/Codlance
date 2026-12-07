require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./lib/mongodb');
const { Problem, Contest, User } = require('./models');

const slugify = (str) =>
  String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const rawProblems = [
  {
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    topics: ['Arrays', 'Hashing'],
    points: 100,
    description:
      'Line 1: n and target separated by space. Line 2: n space-separated integers. Print the 0-based indices i and j (i < j) such that nums[i] + nums[j] == target, or -1 if none exists.',
    tests: [
      { input: '4 9\n2 7 11 15', output: '0 1', hidden: false },
      { input: '3 6\n3 2 4', output: '1 2', hidden: true },
      { input: '2 6\n3 3', output: '0 1', hidden: true },
    ],
  },
  {
    title: 'Second Largest Element',
    difficulty: 'Easy',
    topics: ['Arrays'],
    points: 100,
    description:
      'Line 1: n. Line 2: n space-separated integers. Print the second largest distinct integer, or -1 if all elements are identical.',
    tests: [
      { input: '5\n12 35 1 10 34', output: '34', hidden: false },
      { input: '3\n10 10 10', output: '-1', hidden: true },
      { input: '4\n-5 -2 -9 -1', output: '-2', hidden: true },
    ],
  },
  {
    title: 'Valid Palindrome Phrase',
    difficulty: 'Easy',
    topics: ['Strings'],
    points: 100,
    description:
      'Line 1: A string s. Ignoring non-alphanumeric characters and case, print YES if s reads the same forward and backward, otherwise print NO.',
    tests: [
      { input: 'A man, a plan, a canal: Panama', output: 'YES', hidden: false },
      { input: 'race a car', output: 'NO', hidden: true },
      { input: 'No lemon, no melon!', output: 'YES', hidden: true },
    ],
  },
  {
    title: 'Longest Common Prefix',
    difficulty: 'Easy',
    topics: ['Strings'],
    points: 100,
    description:
      'Line 1: n. Next n lines: one lowercase string per line. Print the longest common prefix among all strings, or NONE if no common prefix exists.',
    tests: [
      { input: '3\nflower\nflow\nflight', output: 'fl', hidden: false },
      { input: '3\ndog\nracecar\ncar', output: 'NONE', hidden: true },
      { input: '2\ninterspecies\ninterstellar', output: 'inters', hidden: true },
    ],
  },
  {
    title: 'Prime Count Up To N',
    difficulty: 'Easy',
    topics: ['Math'],
    points: 100,
    description:
      'Line 1: An integer n (1 <= n <= 100000). Print the total count of prime numbers strictly less than or equal to n.',
    tests: [
      { input: '10', output: '4', hidden: false },
      { input: '1', output: '0', hidden: true },
      { input: '30', output: '10', hidden: true },
    ],
  },
  {
    title: 'Binary Search Target',
    difficulty: 'Easy',
    topics: ['Arrays', 'Sorting'],
    points: 100,
    description:
      'Line 1: n and target. Line 2: n sorted integers in ascending order. Print the 0-based index of target, or -1 if not found.',
    tests: [
      { input: '6 9\n-1 0 3 5 9 12', output: '4', hidden: false },
      { input: '6 2\n-1 0 3 5 9 12', output: '-1', hidden: true },
      { input: '1 5\n5', output: '0', hidden: true },
    ],
  },
  {
    title: 'Merge Two Sorted Arrays',
    difficulty: 'Easy',
    topics: ['Arrays', 'Sorting'],
    points: 100,
    description:
      'Line 1: n and m. Line 2: n sorted integers. Line 3: m sorted integers. Print all n + m integers merged in non-decreasing order separated by spaces.',
    tests: [
      { input: '3 3\n1 3 5\n2 4 6', output: '1 2 3 4 5 6', hidden: false },
      { input: '2 3\n10 20\n1 2 30', output: '1 2 10 20 30', hidden: true },
      { input: '1 1\n5\n5', output: '5 5', hidden: true },
    ],
  },
  {
    title: 'Missing Number In Range',
    difficulty: 'Easy',
    topics: ['Arrays', 'Math'],
    points: 100,
    description:
      'Line 1: n. Line 2: n distinct integers taken from the range [0, n]. Print the single missing number from that range.',
    tests: [
      { input: '3\n3 0 1', output: '2', hidden: false },
      { input: '9\n9 6 4 2 3 5 7 0 1', output: '8', hidden: true },
      { input: '2\n0 1', output: '2', hidden: true },
    ],
  },
  {
    title: 'Balanced Brackets',
    difficulty: 'Easy',
    topics: ['Strings'],
    points: 120,
    description:
      'Line 1: A string containing only (, ), {, }, [ and ]. Print VALID if every opening bracket is closed in the correct order, else INVALID.',
    tests: [
      { input: '({[]})', output: 'VALID', hidden: false },
      { input: '([)]', output: 'INVALID', hidden: true },
      { input: '(((', output: 'INVALID', hidden: true },
    ],
  },
  {
    title: 'Rotate Array Right',
    difficulty: 'Easy',
    topics: ['Arrays'],
    points: 120,
    description:
      'Line 1: n and k. Line 2: n integers. Rotate the array to the right by k steps and print the resulting space-separated elements.',
    tests: [
      { input: '7 3\n1 2 3 4 5 6 7', output: '5 6 7 1 2 3 4', hidden: false },
      { input: '4 6\n10 20 30 40', output: '30 40 10 20', hidden: true },
      { input: '3 0\n4 5 6', output: '4 5 6', hidden: true },
    ],
  },
  {
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    topics: ['Arrays', 'Hashing'],
    points: 200,
    description:
      'Line 1: n and k. Line 2: n integers (can be negative). Print the total number of contiguous subarrays whose sum equals k.',
    tests: [
      { input: '3 2\n1 1 1', output: '2', hidden: false },
      { input: '3 3\n1 2 3', output: '2', hidden: true },
      { input: '5 0\n1 -1 1 -1 0', output: '7', hidden: true },
    ],
  },
  {
    title: 'Longest Substring Without Repeats',
    difficulty: 'Medium',
    topics: ['Strings', 'Hashing'],
    points: 200,
    description:
      'Line 1: A non-empty string s without spaces. Print the length of the longest contiguous substring with all unique characters.',
    tests: [
      { input: 'abcabcbb', output: '3', hidden: false },
      { input: 'bbbbb', output: '1', hidden: true },
      { input: 'pwwkew', output: '3', hidden: true },
    ],
  },
  {
    title: 'Spiral Matrix Traversal',
    difficulty: 'Medium',
    topics: ['Arrays'],
    points: 200,
    description:
      'Line 1: r and c. Next r lines: c integers each. Print all elements of the matrix in clockwise spiral order separated by spaces.',
    tests: [
      { input: '3 3\n1 2 3\n4 5 6\n7 8 9', output: '1 2 3 6 9 8 7 4 5', hidden: false },
      { input: '2 4\n1 2 3 4\n5 6 7 8', output: '1 2 3 4 8 7 6 5', hidden: true },
      { input: '1 3\n9 8 7', output: '9 8 7', hidden: true },
    ],
  },
  {
    title: 'Anagram Group Count',
    difficulty: 'Medium',
    topics: ['Strings', 'Hashing', 'Sorting'],
    points: 200,
    description:
      'Line 1: n. Next n lines: one lowercase word per line. Group words that are anagrams of each other and print the total number of distinct groups.',
    tests: [
      { input: '6\neat\ntea\ntan\nate\nnat\nbat', output: '3', hidden: false },
      { input: '3\nabc\nbca\ncab', output: '1', hidden: true },
      { input: '3\none\ntwo\nthree', output: '3', hidden: true },
    ],
  },
  {
    title: 'Minimum Coins For Change',
    difficulty: 'Medium',
    topics: ['Dynamic'],
    points: 220,
    description:
      'Line 1: n (coin types) and amount. Line 2: n distinct positive coin denominations. Print the minimum number of coins needed to make amount, or -1 if impossible.',
    tests: [
      { input: '3 11\n1 2 5', output: '3', hidden: false },
      { input: '1 3\n2', output: '-1', hidden: true },
      { input: '4 27\n2 5 10 1', output: '4', hidden: true },
    ],
  },
  {
    title: 'Climbing Stairs Ways',
    difficulty: 'Medium',
    topics: ['Dynamic', 'Math'],
    points: 180,
    description:
      'Line 1: n (1 <= n <= 45), the number of steps in a staircase. Each move you can climb 1 or 2 steps. Print the number of distinct ways to reach the top.',
    tests: [
      { input: '4', output: '5', hidden: false },
      { input: '2', output: '2', hidden: true },
      { input: '10', output: '89', hidden: true },
    ],
  },
  {
    title: 'House Robber Maximum Loot',
    difficulty: 'Medium',
    topics: ['Dynamic', 'Arrays'],
    points: 220,
    description:
      'Line 1: n. Line 2: n non-negative integers representing money in each house along a street. You cannot rob two adjacent houses. Print the maximum amount you can rob.',
    tests: [
      { input: '5\n2 7 9 3 1', output: '12', hidden: false },
      { input: '4\n1 2 3 1', output: '4', hidden: true },
      { input: '4\n10 5 2 20', output: '30', hidden: true },
    ],
  },
  {
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    topics: ['Dynamic', 'Arrays'],
    points: 250,
    description:
      'Line 1: n. Line 2: n integers. Print the length of the longest strictly increasing subsequence.',
    tests: [
      { input: '8\n10 9 2 5 3 7 101 18', output: '4', hidden: false },
      { input: '6\n0 1 0 3 2 3', output: '4', hidden: true },
      { input: '5\n7 7 7 7 7', output: '1', hidden: true },
    ],
  },
  {
    title: 'Binary Tree Level Order Sum',
    difficulty: 'Medium',
    topics: ['Trees'],
    points: 240,
    description:
      'Line 1: n (number of nodes in level-order array representation, where -1 denotes null). Line 2: n space-separated integers. Print the sum of node values at each level separated by spaces.',
    tests: [
      { input: '7\n3 9 20 -1 -1 15 7', output: '3 29 22', hidden: false },
      { input: '3\n1 2 3', output: '1 5', hidden: true },
      { input: '5\n5 4 -1 3 -1', output: '5 4 3', hidden: true },
    ],
  },
  {
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    topics: ['Trees'],
    points: 250,
    description:
      'Line 1: n (level-order tree size, -1 for null). Line 2: n integers. Print TRUE if the binary tree is a valid strict BST, otherwise print FALSE.',
    tests: [
      { input: '3\n2 1 3', output: 'TRUE', hidden: false },
      { input: '7\n5 1 4 -1 -1 3 6', output: 'FALSE', hidden: true },
      { input: '5\n10 5 15 -1 -1', output: 'TRUE', hidden: true },
    ],
  },
  {
    title: 'Connected Islands Count',
    difficulty: 'Medium',
    topics: ['Graphs', 'Arrays'],
    points: 250,
    description:
      'Line 1: r and c. Next r lines: c binary digits (0 = water, 1 = land) separated by spaces. Print the number of 4-directionally connected islands.',
    tests: [
      { input: '4 5\n1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', output: '3', hidden: false },
      { input: '3 3\n1 1 1\n0 1 0\n1 1 1', output: '1', hidden: true },
      { input: '2 2\n0 0\n0 0', output: '0', hidden: true },
    ],
  },
  {
    title: 'Shortest Path In Binary Grid',
    difficulty: 'Medium',
    topics: ['Graphs'],
    points: 260,
    description:
      'Line 1: r and c. Next r lines: c binary values (0 = open, 1 = blocked). Using 4-directional moves from (0,0) to (r-1,c-1), print the minimum number of steps, or -1 if unreachable.',
    tests: [
      { input: '3 3\n0 0 0\n1 1 0\n0 0 0', output: '4', hidden: false },
      { input: '2 2\n0 1\n1 0', output: '-1', hidden: true },
      { input: '3 4\n0 1 0 0\n0 0 0 1\n1 1 0 0', output: '5', hidden: true },
    ],
  },
  {
    title: 'Course Schedule Cycle Check',
    difficulty: 'Hard',
    topics: ['Graphs'],
    points: 300,
    description:
      'Line 1: numCourses and m (prerequisites). Next m lines: a b meaning you must take b before a. Print YES if all courses can be finished without a cycle, else NO.',
    tests: [
      { input: '2 1\n1 0', output: 'YES', hidden: false },
      { input: '2 2\n1 0\n0 1', output: 'NO', hidden: true },
      { input: '4 4\n1 0\n2 0\n3 1\n3 2', output: 'YES', hidden: true },
    ],
  },
  {
    title: 'Lowest Common Ancestor BST',
    difficulty: 'Hard',
    topics: ['Trees'],
    points: 300,
    description:
      'Line 1: n, p, q. Line 2: n distinct integers inserted sequentially into a Binary Search Tree. Print the value of the Lowest Common Ancestor of nodes p and q.',
    tests: [
      { input: '9 2 8\n6 2 8 0 4 7 9 3 5', output: '6', hidden: false },
      { input: '9 2 4\n6 2 8 0 4 7 9 3 5', output: '2', hidden: true },
      { input: '3 1 3\n2 1 3', output: '2', hidden: true },
    ],
  },
  {
    title: 'Dijkstra Shortest Distances',
    difficulty: 'Hard',
    topics: ['Graphs'],
    points: 350,
    description:
      'Line 1: n (nodes 1..n), m (directed weighted edges), and source s. Next m lines: u v w. Print shortest distances from s to nodes 1..n separated by spaces (-1 if unreachable).',
    tests: [
      { input: '4 4 1\n1 2 1\n2 3 2\n1 3 4\n3 4 1', output: '0 1 3 4', hidden: false },
      { input: '3 1 1\n1 2 5', output: '0 5 -1', hidden: true },
      { input: '4 5 2\n2 1 2\n2 3 3\n1 3 1\n3 4 6\n1 4 10', output: '2 0 3 9', hidden: true },
    ],
  },
  {
    title: 'Edit Distance Operations',
    difficulty: 'Hard',
    topics: ['Dynamic', 'Strings'],
    points: 350,
    description:
      'Line 1: word1. Line 2: word2. Print the minimum number of single-character insertions, deletions, or replacements required to convert word1 into word2.',
    tests: [
      { input: 'horse\nros', output: '3', hidden: false },
      { input: 'intention\nexecution', output: '5', hidden: true },
      { input: 'same\nsame', output: '0', hidden: true },
    ],
  },
  {
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topics: ['Arrays'],
    points: 350,
    description:
      'Line 1: n. Line 2: n non-negative integers representing an elevation map where each bar has width 1. Print how much water can be trapped after raining.',
    tests: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6', hidden: false },
      { input: '6\n4 2 0 3 2 5', output: '9', hidden: true },
      { input: '4\n1 2 3 4', output: '0', hidden: true },
    ],
  },
  {
    title: 'Minimum Window Substring',
    difficulty: 'Expert',
    topics: ['Strings', 'Hashing'],
    points: 450,
    description:
      'Line 1: string s. Line 2: string t. Print the minimum contiguous window substring of s that contains every character of t (including multiplicity), or NONE if no such window exists.',
    tests: [
      { input: 'ADOBECODEBANC\nABC', output: 'BANC', hidden: false },
      { input: 'a\na', output: 'a', hidden: true },
      { input: 'a\naa', output: 'NONE', hidden: true },
    ],
  },
  {
    title: 'N-Queens Distinct Solutions',
    difficulty: 'Expert',
    topics: ['Math', 'Arrays'],
    points: 450,
    description:
      'Line 1: n (1 <= n <= 11). Print the total number of distinct ways to place n non-attacking queens on an n x n chessboard.',
    tests: [
      { input: '4', output: '2', hidden: false },
      { input: '1', output: '1', hidden: true },
      { input: '8', output: '92', hidden: true },
    ],
  },
  {
    title: 'Burst Balloons Max Coins',
    difficulty: 'Expert',
    topics: ['Dynamic', 'Arrays'],
    points: 500,
    description:
      'Line 1: n. Line 2: n positive integers representing balloon values. Bursting balloon i yields nums[i-1] * nums[i] * nums[i+1] coins (out-of-bounds treated as 1). Print the maximum coins obtainable.',
    tests: [
      { input: '4\n3 1 5 8', output: '167', hidden: false },
      { input: '2\n1 5', output: '10', hidden: true },
      { input: '3\n2 3 4', output: '36', hidden: true },
    ],
  },
];

async function seedExtra() {
  await connectDB();

  let addedProblems = 0;
  let updatedProblems = 0;

  for (const item of rawProblems) {
    const slug = slugify(item.title);
    const sample = item.tests[0] || { input: '', output: '' };
    const exists = await Problem.findOne({ $or: [{ slug }, { title: item.title }] });

    if (exists) {
      if (!exists.sampleInput && !exists.sampleOutput) {
        await Problem.updateOne(
          { _id: exists._id },
          { $set: { sampleInput: sample.input, sampleOutput: sample.output } }
        );
        updatedProblems++;
      }
      continue;
    }

    await Problem.create({
      title: item.title,
      slug,
      description: item.description,
      difficulty: item.difficulty,
      topics: item.topics,
      points: item.points,
      sampleInput: sample.input,
      sampleOutput: sample.output,
      timeLimit: 2,
      memoryLimit: 128,
      tests: item.tests,
    });
    addedProblems++;
  }

  const allProblems = await Problem.find({});
  const byDiff = {
    Easy: allProblems.filter((p) => p.difficulty === 'Easy'),
    Medium: allProblems.filter((p) => p.difficulty === 'Medium'),
    Hard: allProblems.filter((p) => p.difficulty === 'Hard'),
    Expert: allProblems.filter((p) => p.difficulty === 'Expert'),
  };

  const pickIds = (pool, count, offset = 0) => {
    if (!pool.length) return allProblems.slice(0, count).map((p) => p._id);
    const res = [];
    for (let i = 0; i < count; i++) {
      res.push(pool[(offset + i) % pool.length]._id);
    }
    return [...new Set(res.map(String))].map((id) => new mongoose.Types.ObjectId(id));
  };

  const creator = await User.findOne({});
  const now = Date.now();
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  const contestsToSeed = [
    {
      name: 'Codlance Live Arena #1',
      description: 'Live 2-hour coding showdown featuring arrays, strings, and greedy challenges.',
      category: 'Beginner',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now - 25 * MIN),
      durationMin: 120,
      endTime: new Date(now + 95 * MIN),
      problems: pickIds(byDiff.Easy, 4, 0),
    },
    {
      name: 'Algorithmic Blitz Live',
      description: 'Live mid-week speed round covering dynamic programming, trees, and graphs.',
      category: 'Intermediate',
      isPaid: true,
      entryFee: 199,
      prizePool: 5000,
      startTime: new Date(now - 15 * MIN),
      durationMin: 90,
      endTime: new Date(now + 75 * MIN),
      problems: pickIds([...byDiff.Medium, ...byDiff.Hard], 5, 1),
    },
    {
      name: 'Starter Sprint — 48h Countdown',
      description: 'Beginner-friendly problem set designed to sharpen core logic and edge-case handling.',
      category: 'Beginner',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now + 2 * DAY),
      durationMin: 75,
      endTime: new Date(now + 2 * DAY + 75 * MIN),
      problems: pickIds(byDiff.Easy, 4, 3),
    },
    {
      name: 'Two-Day Graph & DP Challenge',
      description: 'Intermediate contest kicking off in 2 days with shortest paths and DP state transitions.',
      category: 'Intermediate',
      isPaid: true,
      entryFee: 299,
      prizePool: 7500,
      startTime: new Date(now + 2 * DAY + 4 * HOUR),
      durationMin: 120,
      endTime: new Date(now + 2 * DAY + 6 * HOUR),
      problems: pickIds(byDiff.Medium, 5, 2),
    },
    {
      name: 'Mid-Week Data Structures Cup',
      description: 'Balanced 5-problem set testing hash maps, binary search trees, and matrix traversal.',
      category: 'Intermediate',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now + 4 * DAY),
      durationMin: 100,
      endTime: new Date(now + 4 * DAY + 100 * MIN),
      problems: pickIds([...byDiff.Easy, ...byDiff.Medium], 5, 4),
    },
    {
      name: 'Grandmaster Qualification Round',
      description: 'High-intensity advanced contest featuring Dijkstra, edit distance, and interval DP.',
      category: 'Advanced',
      isPaid: true,
      entryFee: 399,
      prizePool: 10000,
      startTime: new Date(now + 4 * DAY + 3 * HOUR),
      durationMin: 150,
      endTime: new Date(now + 4 * DAY + 5.5 * HOUR),
      problems: pickIds([...byDiff.Hard, ...byDiff.Expert], 5, 0),
    },
    {
      name: 'Weekly Beginner Warmup #12',
      description: 'Next week weekend warmup for newcomers practicing clean input/output and loops.',
      category: 'Beginner',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now + 7 * DAY),
      durationMin: 60,
      endTime: new Date(now + 7 * DAY + 60 * MIN),
      problems: pickIds(byDiff.Easy, 3, 5),
    },
    {
      name: 'Codlance Championship Series',
      description: 'Flagship weekly advanced championship with 6 multi-topic algorithmic problems.',
      category: 'Advanced',
      isPaid: true,
      entryFee: 499,
      prizePool: 15000,
      startTime: new Date(now + 7 * DAY + 2 * HOUR),
      durationMin: 180,
      endTime: new Date(now + 7 * DAY + 5 * HOUR),
      problems: pickIds([...byDiff.Medium, ...byDiff.Hard, ...byDiff.Expert], 6, 1),
    },
    {
      name: 'Autumn Coding Open',
      description: 'Completed rated round covering sliding windows, DP, and BFS grid navigation.',
      category: 'Intermediate',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now - 3 * DAY),
      durationMin: 120,
      endTime: new Date(now - 3 * DAY + 120 * MIN),
      problems: pickIds(byDiff.Medium, 4, 0),
    },
    {
      name: 'Apex Algorithmic Invitational',
      description: 'Completed advanced invitational featuring N-Queens, Burst Balloons, and shortest paths.',
      category: 'Advanced',
      isPaid: false,
      entryFee: 0,
      prizePool: 0,
      startTime: new Date(now - 6 * DAY),
      durationMin: 150,
      endTime: new Date(now - 6 * DAY + 150 * MIN),
      problems: pickIds([...byDiff.Hard, ...byDiff.Expert], 5, 2),
    },
  ];

  let addedContests = 0;
  let updatedContests = 0;

  for (const c of contestsToSeed) {
    const exists = await Contest.findOne({ name: c.name });
    if (exists) {
      await Contest.updateOne(
        { _id: exists._id },
        {
          $set: {
            status: 'published',
            category: c.category,
            isPaid: c.isPaid,
            entryFee: c.entryFee,
            prizePool: c.prizePool,
            startTime: c.startTime,
            endTime: c.endTime,
            durationMin: c.durationMin,
          },
        }
      );
      updatedContests++;
      continue;
    }

    await Contest.create({
      name: c.name,
      category: c.category,
      description: c.description,
      status: 'published',
      isPaid: c.isPaid,
      entryFee: c.entryFee,
      prizePool: c.prizePool,
      startTime: c.startTime,
      endTime: c.endTime,
      durationMin: c.durationMin,
      problems: c.problems,
      registered: [],
      createdBy: creator ? creator._id : undefined,
    });
    addedContests++;
  }

  console.log(`Problems -> added: ${addedProblems}, sample fields synced: ${updatedProblems}`);
  console.log(`Contests -> added: ${addedContests}, published/updated: ${updatedContests}`);
  await mongoose.disconnect();
  process.exit(0);
}

seedExtra().catch((err) => {
  console.error('Seed extra failed:', err);
  process.exit(1);
});