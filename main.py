from cube import RubiksCube
from scramble import ScrambleGenerator


def apply_move(cube, move):

    face = move[0]

    if "'" in move:
        cube.move(face, False)

    elif "2" in move:
        cube.move(face, True)
        cube.move(face, True)

    else:
        cube.move(face, True)


def main():

    print("================================")
    print("     RUBIK'S CUBE SOLVER")
    print("================================")

    cube = RubiksCube()

    generator = ScrambleGenerator()

    print("\nINITIAL CUBE:")
    cube.display()

    print("\nGENERATING SCRAMBLE...")

    scramble = generator.generate_scramble(20)

    print("\nSCRAMBLE MOVES:")
    print(" ".join(scramble))

    print("\nAPPLYING SCRAMBLE...")

    for move in scramble:
        apply_move(cube, move)

    print("\nSCRAMBLED CUBE:")
    cube.display()

    print("\nVALIDATING CUBE:")
    cube.validate_cube()


if __name__ == "__main__":
    main()