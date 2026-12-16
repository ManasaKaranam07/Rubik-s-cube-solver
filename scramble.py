import random


class ScrambleGenerator:

    def __init__(self):
        self.moves = ["U", "D", "F", "B", "L", "R"]

    def generate_scramble(self, length=20):

        scramble = []
        previous_move = None

        for _ in range(length):

            available_moves = [
                move for move in self.moves
                if move != previous_move
            ]

            move = random.choice(available_moves)

            direction = random.choice(["", "'", "2"])

            scramble.append(move + direction)

            previous_move = move

        return scramble


if __name__ == "__main__":

    generator = ScrambleGenerator()

    print("===== RUBIK'S CUBE SCRAMBLE GENERATOR =====")

    scramble = generator.generate_scramble(20)

    print("\nGenerated Scramble:")
    print(" ".join(scramble))

    print("\nTotal Moves:", len(scramble))

