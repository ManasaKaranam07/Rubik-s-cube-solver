import random


class RubiksCube:

    def __init__(self):
        self.faces = {
            "U": ["W"] * 9,
            "D": ["Y"] * 9,
            "F": ["G"] * 9,
            "B": ["B"] * 9,
            "L": ["O"] * 9,
            "R": ["R"] * 9
        }

    def get_sticker_positions(self):
        positions = {}

        for face, colors in self.faces.items():
            for i, color in enumerate(colors):
                r, c = divmod(i, 3)

                if face == "F":
                    p, n = (c-1, 1-r, 1), (0, 0, 1)
                elif face == "B":
                    p, n = (1-c, 1-r, -1), (0, 0, -1)
                elif face == "U":
                    p, n = (c-1, 1, r-1), (0, 1, 0)
                elif face == "D":
                    p, n = (c-1, -1, 1-r), (0, -1, 0)
                elif face == "R":
                    p, n = (1, 1-r, 1-c), (1, 0, 0)
                else:
                    p, n = (-1, 1-r, c-1), (-1, 0, 0)

                positions[(p, n)] = color

        return positions

    def rotate_vector(self, v, axis, direction):
        cross = (
            axis[1]*v[2] - axis[2]*v[1],
            axis[2]*v[0] - axis[0]*v[2],
            axis[0]*v[1] - axis[1]*v[0]
        )

        dot = sum(a*b for a, b in zip(axis, v))

        return tuple(
            direction * cross[i] + axis[i]*dot
            for i in range(3)
        )

    def move(self, face, clockwise=True):

        normals = {
            "F": (0, 0, 1),
            "B": (0, 0, -1),
            "U": (0, 1, 0),
            "D": (0, -1, 0),
            "R": (1, 0, 0),
            "L": (-1, 0, 0)
        }

        if face not in normals:
            print("Invalid move!")
            return

        axis = normals[face]
        direction = -1 if clockwise else 1

        old_positions = self.get_sticker_positions()
        new_positions = {}

        for (position, normal), color in old_positions.items():

            if sum(position[i]*axis[i] for i in range(3)) == 1:

                new_position = self.rotate_vector(
                    position, axis, direction
                )

                new_normal = self.rotate_vector(
                    normal, axis, direction
                )

                new_positions[(new_position, new_normal)] = color

            else:
                new_positions[(position, normal)] = color

        for face_name in self.faces:

            for i in range(9):
                r, c = divmod(i, 3)

                if face_name == "F":
                    p, n = (c-1, 1-r, 1), (0, 0, 1)
                elif face_name == "B":
                    p, n = (1-c, 1-r, -1), (0, 0, -1)
                elif face_name == "U":
                    p, n = (c-1, 1, r-1), (0, 1, 0)
                elif face_name == "D":
                    p, n = (c-1, -1, 1-r), (0, -1, 0)
                elif face_name == "R":
                    p, n = (1, 1-r, 1-c), (1, 0, 0)
                else:
                    p, n = (-1, 1-r, c-1), (-1, 0, 0)

                self.faces[face_name][i] = new_positions[(p, n)]

    def scramble(self, number_of_moves=20):

        possible_moves = ["F", "B", "R", "L", "U", "D"]

        scramble_sequence = []
        previous_face = None

        for _ in range(number_of_moves):

            available_moves = [
                move for move in possible_moves
                if move != previous_face
            ]

            face = random.choice(available_moves)
            clockwise = random.choice([True, False])

            self.move(face, clockwise)

            if clockwise:
                scramble_sequence.append(face)
            else:
                scramble_sequence.append(face + "'")

            previous_face = face

        return scramble_sequence

    def display(self):
        print("\n------ RUBIK'S CUBE ------")

        for face, colors in self.faces.items():
            print(face, ":", colors)

    def validate_cube(self):

        counts = {}

        for stickers in self.faces.values():
            for color in stickers:
                counts[color] = counts.get(color, 0) + 1

        print("\nColour counts:", counts)

        if len(counts) == 6 and all(x == 9 for x in counts.values()):
            print("Cube is valid!")
        else:
            print("Cube is invalid!")


if __name__ == "__main__":

    cube = RubiksCube()

    print("INITIAL CUBE")
    cube.display()

    print("\nGENERATING SCRAMBLE...")

    scramble_moves = cube.scramble(20)

    print("\nSCRAMBLE MOVES:")
    print(" ".join(scramble_moves))

    print("\nSCRAMBLED CUBE:")
    cube.display()

    print("\nVALIDATING SCRAMBLED CUBE:")
    cube.validate_cube()