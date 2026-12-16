from rubik_solver import Cube, init_solver, solve


class CubeSolver:

    def __init__(self):
        print("Initializing Rubik's Cube Solver...")
        init_solver()
        print("Solver is ready!")

    def solve_cube(self, scramble):

        cube = Cube()
        cube.move(scramble)

        solution = solve(cube)

        return solution


if __name__ == "__main__":

    solver = CubeSolver()

    scramble = "R U R' U'"

    print("\nOriginal Scramble:", scramble)

    solution = solver.solve_cube(scramble)

    print("\nSolution:", solution)