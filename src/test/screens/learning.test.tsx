import { fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { config } from '../../config';
import { openApp, savedData } from '../open-app';

afterEach(() => { config.payments = false; });
const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));

test('marking a verse understood saves it and opens the next', async () => {
  await openApp('/study/c1');
  await press('Understood');
  await waitFor(() => expect(screen).toHavePathname('/study/c2'));
  expect((await savedData()).understood).toEqual(['c1']);
});

test('a quiz can be played to the end, and the best score is saved', async () => {
  await openApp('/quiz/blank', { quizBest: { blank: 0 }, showRoman: false });
  for (let i = 1; i <= 10; i++) {
    expect(screen.getByText(`${i} of 10`)).toBeTruthy();
    // The options are the only buttons without a label of their own.
    await fireEvent.press(screen.getAllByRole('button').filter((b) => !b.props['aria-label'] && !b.props.accessibilityLabel)[0]);
    await press(i === 10 ? 'See how it went' : 'Continue');
  }
  const score = Number(/^(\d+) of 10$/.exec(screen.getByText(/^\d+ of 10$/).props.children.join(''))![1]);
  expect((await savedData()).quizBest.blank).toBe(score);
  await press('Play again');
  expect(await screen.findByText('1 of 10')).toBeTruthy();
});

test('a verse quiz lets the reader try until right, then goes on to the next', async () => {
  await openApp('/quiz');
  await press('Quiz 9');
  const options = () => screen.getAllByRole('button').filter((b) => !b.props['aria-label'] && !b.props.accessibilityLabel);
  for (let i = 1; i <= 10; i++) {
    for (let n = 0; n < 3 && !screen.queryByText('Yes, that is the one.'); n++) await fireEvent.press(options()[n]);
    expect(screen.getByText('Yes, that is the one.')).toBeTruthy();
    await press(i === 10 ? 'See how it went' : 'Continue');
  }
  expect((await savedData()).quizBest['verses-9']).toEqual(expect.any(Number));
  await press('Go on to Quiz 10');
  expect(screen).toHavePathname('/quiz/verses-10');
  expect(screen.getByText('1 of 10')).toBeTruthy();
});

test('an unknown game or verse goes back to its list', async () => {
  await openApp('/quiz/nonsense');
  expect(screen).toHavePathname('/quiz');
  await openApp('/study/zz');
  expect(screen).toHavePathname('/study');
});

test('with payments on, study is locked until the trial starts', async () => {
  config.payments = true;
  await openApp('/study/c1');
  expect(screen.queryByLabelText('Understood')).toBeNull();
  await press('See the free trial');
  await press('Start 7 days free');
  await waitFor(() => expect(screen.getByLabelText('Understood')).toBeTruthy());
  expect((await savedData()).trialStart).not.toBeNull();
});

test('the glossary search narrows the list and opens a person', async () => {
  await openApp('/glossary');
  await fireEvent.changeText(screen.getByLabelText('Search characters'), 'siya');
  expect(screen.queryByLabelText('Kesari')).toBeNull();
  await press('Sita');
  expect(screen).toHavePathname('/glossary/sita');
});
